import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db, make_engine
from app.main import app, auth_attempts
from app.models import ActionItem, Participant, Segment, Summary
from app.services.transcript import parse_transcript


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("AUTH_MODE", "accounts")
    auth_attempts.clear()
    engine = make_engine(f"sqlite:///{tmp_path / 'test.db'}")
    Base.metadata.create_all(engine)
    factory = sessionmaker(engine, expire_on_commit=False)

    def override():
        with factory() as db:
            yield db

    app.dependency_overrides[get_db] = override
    with TestClient(app) as client:
        client.post(
            "/api/auth/signup",
            json={
                "name": "Alex Morgan",
                "email": "alex@example.test",
                "password": "test-password-123",
            },
        )
        yield client, factory
    app.dependency_overrides.clear()
    engine.dispose()


PAYLOAD = {
    "title": "Design review",
    "meeting_date": "2026-12-12",
    "participants": ["Sarah", "Alex"],
    "transcript": "Sarah: Welcome to the design review.\nAlex: I will share the prototype tomorrow.",
}


def test_crud_persistence_and_cascades(client):
    http, factory = client
    created = http.post("/api/meetings", json=PAYLOAD)
    assert created.status_code == 201
    meeting = created.json()
    mid = meeting["id"]
    assert len(meeting["segments"]) == 2
    assert meeting["summary"]["overview"]
    assert len(meeting["action_items"]) == 1
    assert http.get(f"/api/meetings/{mid}").json() == meeting
    task = http.post(
        f"/api/meetings/{mid}/action-items", json={"text": "Review proposal", "assignee": "Sarah"}
    ).json()
    response = http.patch(
        f"/api/action-items/{task['id']}",
        json={**task, "text": "Review final proposal", "is_complete": True},
    )
    assert response.json()["is_complete"] is True
    metadata = {k: v for k, v in PAYLOAD.items() if k != "transcript"}
    metadata["title"] = "Updated design review"
    assert http.patch(f"/api/meetings/{mid}", json=metadata).status_code == 200
    assert http.get(f"/api/meetings/{mid}").json()["title"] == metadata["title"]
    assert http.delete(f"/api/meetings/{mid}").status_code == 204
    assert http.get(f"/api/meetings/{mid}").status_code == 404
    with factory() as db:
        for model in [Participant, Segment, Summary, ActionItem]:
            assert db.scalar(select(func.count()).select_from(model)) == 0


def test_filters_and_validation(client):
    http, _ = client
    http.post("/api/meetings", json=PAYLOAD)
    assert len(http.get("/api/meetings?q=alex").json()) == 1
    assert http.get("/api/meetings?q=%25").json() == []
    assert http.get("/api/meetings?participant=Missing").json() == []
    assert http.get("/api/meetings?date_from=2026-12-13").json() == []
    assert http.get("/api/meetings?date_to=2026-12-11").json() == []
    for change in [
        {"title": " "},
        {"participants": [" "]},
        {"transcript": " "},
        {"meeting_date": "bad"},
    ]:
        assert http.post("/api/meetings", json={**PAYLOAD, **change}).status_code == 422
    assert http.patch("/api/action-items/999", json={"text": "Hello"}).status_code == 404


def test_transcript_normalization():
    segments = parse_transcript(
        "WEBVTT\n\n00:00:01.000 --> 00:00:04.000\nSarah: Hello world\n\n00:00:05.000 --> 00:00:09.000\nAlex: Thanks Sarah",
        "Speaker",
    )
    assert segments[0]["speaker"] == "Sarah"
    assert segments[1]["start_seconds"] == 5
    with pytest.raises(ValueError):
        parse_transcript("00:00:05.000 --> 00:00:02.000\nBad timing", "Speaker")


def test_multiline_vtt_keeps_one_cue():
    cues = parse_transcript(
        "WEBVTT\n\n1\n00:00:01.000 --> 00:00:04.000\n<v Sarah>Hello\nworld</v>\n",
        "Speaker",
    )
    assert len(cues) == 1
    assert cues[0]["text"] == "Hello world"
    assert cues[0]["end_seconds"] == 4


def test_seed_does_not_restore_deleted_meetings(client, monkeypatch):

    from app import seed as seed_module
    from app.models import Meeting

    _, factory = client
    monkeypatch.setattr(seed_module, "SessionLocal", factory)
    seed_module.seed()
    with factory() as db:
        assert db.scalar(select(func.count()).select_from(Meeting)) == 6
        for meeting in db.scalars(select(Meeting)).all():
            db.delete(meeting)
        db.commit()
    seed_module.seed()
    with factory() as db:
        assert db.scalar(select(func.count()).select_from(Meeting)) == 0


def test_combined_filters_and_sort_order(client):
    http, _ = client
    for title, day, names in [
        ("Design alpha", "2026-12-10", ["Sarah", "Alex"]),
        ("Design beta", "2026-12-12", ["Sarah"]),
        ("Engineering", "2026-12-11", ["Alex"]),
    ]:
        assert (
            http.post(
                "/api/meetings",
                json={**PAYLOAD, "title": title, "meeting_date": day, "participants": names},
            ).status_code
            == 201
        )
    recent = http.get("/api/meetings").json()
    assert [m["meeting_date"] for m in recent] == ["2026-12-12", "2026-12-11", "2026-12-10"]
    oldest = http.get("/api/meetings?sort=oldest").json()
    assert oldest[0]["title"] == "Design alpha"
    filtered = http.get(
        "/api/meetings?q=design&participant=Sarah&date_from=2026-12-11&date_to=2026-12-12"
    ).json()
    assert [m["title"] for m in filtered] == ["Design beta"]
    assert http.get("/api/meetings?sort=invalid").status_code == 422


def test_contents_survive_database_reopen(client):
    from app.models import Meeting
    from app.services.meetings import serialize

    http, factory = client
    created = http.post("/api/meetings", json=PAYLOAD).json()
    task = created["action_items"][0]
    assert (
        http.patch(
            f"/api/action-items/{task['id']}",
            json={**task, "text": "Revised follow up", "is_complete": True},
        ).status_code
        == 200
    )
    expected = http.get(f"/api/meetings/{created['id']}").json()
    engine = make_engine(str(factory.kw["bind"].url))
    with sessionmaker(engine)() as db:
        assert serialize(db.get(Meeting, created["id"])) == expected
    engine.dispose()
    assert http.delete(f"/api/action-items/{task['id']}").status_code == 204
    assert http.get(f"/api/meetings/{created['id']}").json()["action_items"] == []


@pytest.mark.parametrize(
    "text",
    [
        "WEBVTT\n\n00:00:05.000 --> 00:00:02.000\nBackwards",
        "WEBVTT\n\n00:00:00.000 --> 00:00:04.000\nFirst\n\n00:00:02.000 --> 00:00:05.000\nOverlap",
        "WEBVTT\n\n00:99:00.000 --> 01:00:00.000\nBad minutes",
        "WEBVTT\n\n00:00:01.000 --> 00:00:04.000",
    ],
)
def test_invalid_import_is_rejected_without_partial_meeting(client, text):
    http, _ = client
    response = http.post("/api/meetings", json={**PAYLOAD, "transcript": text})
    assert response.status_code == 422
    assert http.get("/api/meetings").json() == []


def test_authentication_and_account_isolation(client):
    http, factory = client
    first = http.post("/api/meetings", json=PAYLOAD).json()
    assert http.post("/api/auth/signout").status_code == 204
    assert http.get("/api/meetings").status_code == 401
    assert (
        http.post(
            "/api/auth/signin",
            json={"email": "alex@example.test", "password": "incorrect-password"},
        ).status_code
        == 401
    )
    assert (
        http.post(
            "/api/auth/signup",
            json={
                "name": "Jamie Reed",
                "email": "jamie@example.test",
                "password": "another-password",
            },
        ).status_code
        == 201
    )
    assert http.get("/api/auth/me").json()["name"] == "Jamie Reed"
    assert http.get("/api/meetings").json() == []
    assert http.get(f"/api/meetings/{first['id']}").status_code == 404
    assert http.delete(f"/api/meetings/{first['id']}").status_code == 404
    assert (
        http.post(
            "/api/auth/signup",
            json={
                "name": "Duplicate",
                "email": "JAMIE@example.test",
                "password": "another-password",
            },
        ).status_code
        == 409
    )
    assert (
        http.post("/api/auth/signout", headers={"origin": "https://untrusted.example"}).status_code
        == 403
    )
    assert http.post("/api/auth/signout").status_code == 204
    assert (
        http.post(
            "/api/auth/signin", json={"email": "alex@example.test", "password": "test-password-123"}
        ).status_code
        == 200
    )
    assert len(http.get("/api/meetings").json()) == 1


def test_default_demo_workspace(client, monkeypatch):
    http, _ = client
    monkeypatch.setenv("AUTH_MODE", "demo")
    http.post("/api/auth/signout")
    assert http.get("/api/auth/me").json()["name"] == "Aaditi Vithal"
    assert http.post("/api/meetings", json=PAYLOAD).status_code == 201
    assert len(http.get("/api/meetings").json()) == 1


def test_optional_ai_summary(client, monkeypatch):
    import httpx

    from app.services import llm

    http, _ = client
    meeting = http.post("/api/meetings", json=PAYLOAD).json()
    url = f"/api/meetings/{meeting['id']}/summary"
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    assert http.post(url).status_code == 422
    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    payloads = []

    def request(self, url, **kwargs):
        payloads.append(kwargs["json"])
        return httpx.Response(
            200,
            request=httpx.Request("POST", url),
            json={
                "choices": [
                    {
                        "message": {
                            "content": '{"overview":"A concise overview.","topics":["Planning"]}'
                        }
                    }
                ]
            },
        )

    monkeypatch.setattr(httpx.Client, "post", request)
    # Call the service directly so the mocked outbound client does not intercept TestClient.
    _, factory = client
    from app.models import Meeting

    with factory() as db:
        result = llm.generate_summary(db.get(Meeting, meeting["id"]))
    assert result.overview == "A concise overview."
    assert payloads[0]["store"] is False
    monkeypatch.undo()
    monkeypatch.setenv("AUTH_MODE", "accounts")
    monkeypatch.setattr(llm, "generate_summary", lambda meeting: result)
    updated = http.post(url).json()
    assert updated["summary"]["source"] == "ai"
    assert updated["summary"]["topics"] == ["Planning"]
    assert updated["action_items"] == meeting["action_items"]

    def fail(meeting):
        raise httpx.ReadTimeout("timeout")

    monkeypatch.setattr(llm, "generate_summary", fail)
    assert http.post(url).status_code == 502
    assert http.get(f"/api/meetings/{meeting['id']}").json()["summary"] == updated["summary"]
