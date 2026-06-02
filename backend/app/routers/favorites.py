import json

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models import Favorite


class FavoriteIn(BaseModel):
    type: str
    payload: dict
    user_id: str = "me"


def _to_out(fav: Favorite) -> dict:
    return {
        "id": fav.id,
        "user_id": fav.user_id,
        "type": fav.type,
        "payload": json.loads(fav.payload),
        "created_at": fav.created_at.isoformat(),
    }


router = APIRouter(prefix="/api/favorites", tags=["favorites"])


@router.get("")
def list_favorites(user_id: str = "me", session: Session = Depends(get_session)):
    rows = session.exec(select(Favorite).where(Favorite.user_id == user_id)).all()
    return [_to_out(r) for r in rows]


@router.post("")
def create_favorite(body: FavoriteIn, session: Session = Depends(get_session)):
    fav = Favorite(
        user_id=body.user_id, type=body.type, payload=json.dumps(body.payload)
    )
    session.add(fav)
    session.commit()
    session.refresh(fav)
    return _to_out(fav)


@router.delete("/{favorite_id}")
def delete_favorite(favorite_id: int, session: Session = Depends(get_session)):
    fav = session.get(Favorite, favorite_id)
    if fav is None:
        raise HTTPException(status_code=404, detail="favorite not found")
    session.delete(fav)
    session.commit()
    return {"deleted": favorite_id}
