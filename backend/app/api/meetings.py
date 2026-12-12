from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from ..auth import current_user
from ..database import get_db
from ..models import ActionItem, Meeting, Participant
from ..schemas import MeetingCreate, MeetingMetadata, TaskInput
from ..services.meetings import create_meeting, serialize, task_dict

router = APIRouter(prefix="/api")


def find(db, meeting_id, user):
    meeting = db.get(Meeting, meeting_id)
    if not meeting or meeting.owner_id != user.id:
        raise HTTPException(404, "Meeting not found")
    return meeting


@router.get("/meetings")
def list_meetings(
    q: str = Query(default="", max_length=200),
    participant: str = "",
    date_from: date | None = None,
    date_to: date | None = None,
    sort: str = Query(default="recent", pattern="^(recent|oldest)$"),
    user=Depends(current_user),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Meeting)
        .where(Meeting.owner_id == user.id)
        .options(selectinload(Meeting.participants))
    )
    if q.strip():
        pattern = "%" + q.strip().replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%"
        stmt = stmt.where(
            or_(
                Meeting.title.ilike(pattern, escape="!"),
                Meeting.participants.any(Participant.name.ilike(pattern, escape="!")),
            )
        )
    if participant:
        stmt = stmt.where(Meeting.participants.any(Participant.name == participant))
    if date_from:
        stmt = stmt.where(Meeting.meeting_date >= date_from.isoformat())
    if date_to:
        stmt = stmt.where(Meeting.meeting_date <= date_to.isoformat())
    stmt = stmt.order_by(
        Meeting.meeting_date.desc() if sort == "recent" else Meeting.meeting_date.asc(),
        Meeting.id.desc(),
    )
    return [serialize(m, False) for m in db.scalars(stmt).all()]


@router.post("/meetings", status_code=201)
def create(data: MeetingCreate, user=Depends(current_user), db: Session = Depends(get_db)):
    try:
        meeting = create_meeting(db, data)
        meeting.owner_id = user.id
        db.commit()
        return serialize(meeting)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc


@router.get("/meetings/{meeting_id}")
def detail(meeting_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    return serialize(find(db, meeting_id, user))


@router.patch("/meetings/{meeting_id}")
def update(
    meeting_id: int,
    data: MeetingMetadata,
    user=Depends(current_user),
    db: Session = Depends(get_db),
):
    m = find(db, meeting_id, user)
    m.title, m.meeting_date = data.title, data.meeting_date.isoformat()
    m.participants = [Participant(name=n) for n in data.participants]
    db.commit()
    return serialize(m)


@router.delete("/meetings/{meeting_id}", status_code=204)
def delete(meeting_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    db.delete(find(db, meeting_id, user))
    db.commit()
    return Response(status_code=204)


@router.post("/meetings/{meeting_id}/action-items", status_code=201)
def add_task(
    meeting_id: int, data: TaskInput, user=Depends(current_user), db: Session = Depends(get_db)
):
    find(db, meeting_id, user)
    task = ActionItem(meeting_id=meeting_id, **data.model_dump())
    db.add(task)
    db.commit()
    return task_dict(task)


@router.patch("/action-items/{task_id}")
def edit_task(
    task_id: int, data: TaskInput, user=Depends(current_user), db: Session = Depends(get_db)
):
    task = db.get(ActionItem, task_id)
    if not task:
        raise HTTPException(404, "Action item not found")
    find(db, task.meeting_id, user)
    for key, value in data.model_dump().items():
        setattr(task, key, value)
    db.commit()
    return task_dict(task)


@router.delete("/action-items/{task_id}", status_code=204)
def delete_task(task_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    task = db.get(ActionItem, task_id)
    if not task:
        raise HTTPException(404, "Action item not found")
    find(db, task.meeting_id, user)
    db.delete(task)
    db.commit()
    return Response(status_code=204)


@router.post("/meetings/{meeting_id}/summary")
def ai_summary(meeting_id: int, user=Depends(current_user), db: Session = Depends(get_db)):
    import json

    import httpx

    from ..services.llm import generate_summary

    meeting = find(db, meeting_id, user)
    try:
        result = generate_summary(meeting)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from None
    except (httpx.HTTPError, KeyError, IndexError, TypeError):
        raise HTTPException(
            502, "AI generation failed. Your saved summary is unchanged. Try again later."
        ) from None
    meeting.summary.overview = result.overview
    meeting.summary.topics_json = json.dumps(result.topics)
    meeting.summary.source = "ai"
    db.commit()
    return serialize(meeting)
