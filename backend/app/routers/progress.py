from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models import Progress


def _now() -> datetime:
    return datetime.now(timezone.utc)


class ProgressIn(BaseModel):
    module: str
    item: str
    correct: bool
    user_id: str = "me"


def _to_out(p: Progress) -> dict:
    return {
        "id": p.id,
        "user_id": p.user_id,
        "module": p.module,
        "item": p.item,
        "attempts": p.attempts,
        "correct": p.correct,
        "updated_at": p.updated_at.isoformat(),
    }


router = APIRouter(prefix="/api/progress", tags=["progress"])


@router.get("")
def list_progress(user_id: str = "me", session: Session = Depends(get_session)):
    rows = session.exec(select(Progress).where(Progress.user_id == user_id)).all()
    return [_to_out(r) for r in rows]


@router.post("")
def report_progress(body: ProgressIn, session: Session = Depends(get_session)):
    row = session.exec(
        select(Progress).where(
            Progress.user_id == body.user_id,
            Progress.module == body.module,
            Progress.item == body.item,
        )
    ).first()
    if row is None:
        row = Progress(
            user_id=body.user_id, module=body.module, item=body.item, attempts=0, correct=0
        )
    row.attempts += 1
    if body.correct:
        row.correct += 1
    row.updated_at = _now()
    session.add(row)
    session.commit()
    session.refresh(row)
    return _to_out(row)
