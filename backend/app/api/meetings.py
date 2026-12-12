from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..models import ActionItem, Meeting, Participant
from ..schemas import MeetingCreate, MeetingMetadata, TaskInput
from ..services.meetings import create_meeting, serialize, task_dict

router = APIRouter(prefix="/api")


def find(db, meeting_id):
    meeting = db.get(Meeting, meeting_id)
    if not meeting:
        raise HTTPException(404, "Meeting not found")
    return meeting


@router.get("/meetings")
def list_meetings(
    q: str = Query(default="", max_length=200),
    participant: str = "",
    date_from: date | None = None,
    date_to: date | None = None,
    sort: str = Query(default="recent", pattern="^(recent|oldest)$"),
    db: Session = Depends(get_db),
):
    stmt = select(Meeting).options(selectinload(Meeting.participants))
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
def create(data: MeetingCreate, db: Session = Depends(get_db)):
    try:
        return serialize(create_meeting(db, data))
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc


@router.get("/meetings/{meeting_id}")
def detail(meeting_id: int, db: Session = Depends(get_db)):
    return serialize(find(db, meeting_id))


@router.patch("/meetings/{meeting_id}")
def update(meeting_id: int, data: MeetingMetadata, db: Session = Depends(get_db)):
    m = find(db, meeting_id)
    m.title, m.meeting_date = data.title, data.meeting_date.isoformat()
    m.participants = [Participant(name=n) for n in data.participants]
    db.commit()
    return serialize(m)


@router.delete("/meetings/{meeting_id}", status_code=204)
def delete(meeting_id: int, db: Session = Depends(get_db)):
    db.delete(find(db, meeting_id))
    db.commit()
    return Response(status_code=204)


@router.post("/meetings/{meeting_id}/action-items", status_code=201)
def add_task(meeting_id: int, data: TaskInput, db: Session = Depends(get_db)):
    find(db, meeting_id)
    task = ActionItem(meeting_id=meeting_id, **data.model_dump())
    db.add(task)
    db.commit()
    return task_dict(task)


@router.patch("/action-items/{task_id}")
def edit_task(task_id: int, data: TaskInput, db: Session = Depends(get_db)):
    task = db.get(ActionItem, task_id)
    if not task:
        raise HTTPException(404, "Action item not found")
    for key, value in data.model_dump().items():
        setattr(task, key, value)
    db.commit()
    return task_dict(task)


@router.delete("/action-items/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.get(ActionItem, task_id)
    if not task:
        raise HTTPException(404, "Action item not found")
    db.delete(task)
    db.commit()
    return Response(status_code=204)
