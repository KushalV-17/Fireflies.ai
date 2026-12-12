import json

from sqlalchemy.orm import Session

from ..models import ActionItem, Meeting, Participant, Segment, Summary
from .transcript import parse_transcript


def create_meeting(db: Session, data):
    segments = parse_transcript(data.transcript, data.participants[0])
    meeting = Meeting(
        title=data.title,
        meeting_date=data.meeting_date.isoformat(),
        duration_seconds=max(1, int(segments[-1]["end_seconds"] + 1)),
    )
    meeting.participants = [Participant(name=n) for n in data.participants]
    meeting.segments = [Segment(**s) for s in segments]
    # Transparent deterministic preview, not an external AI service.
    meeting.summary = Summary(
        overview=" ".join(s["text"] for s in segments[:3])[:900],
        topics_json=json.dumps(["Discussion", "Next steps"]),
        chapters_json=json.dumps([{"title": "Meeting discussion", "start_seconds": 0}]),
    )
    meeting.action_items = [
        ActionItem(text=s["text"][:1000], assignee=s["speaker"])
        for s in segments
        if any(w in s["text"].lower() for w in ["i will", "i’ll", "action:", "follow up"])
    ]
    db.add(meeting)
    db.commit()
    db.refresh(meeting)
    return meeting


def serialize(meeting, detail=True):
    result = dict(
        id=meeting.id,
        title=meeting.title,
        meeting_date=meeting.meeting_date,
        duration_seconds=meeting.duration_seconds,
        participants=[p.name for p in meeting.participants],
    )
    if detail:
        result.update(
            segments=[
                dict(
                    id=s.id,
                    start_seconds=s.start_seconds,
                    end_seconds=s.end_seconds,
                    speaker=s.speaker,
                    text=s.text,
                )
                for s in meeting.segments
            ],
            summary=dict(
                overview=meeting.summary.overview,
                source=meeting.summary.source,
                topics=json.loads(meeting.summary.topics_json),
                chapters=json.loads(meeting.summary.chapters_json),
            ),
            action_items=[task_dict(t) for t in meeting.action_items],
        )
    return result


def task_dict(task):
    return dict(id=task.id, text=task.text, assignee=task.assignee, is_complete=task.is_complete)
