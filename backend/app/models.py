"""用户数据模型：收藏与练习进度。"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from sqlmodel import Field, SQLModel


def _now() -> datetime:
    return datetime.now(timezone.utc)


class Favorite(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(default="me", index=True)
    type: str  # "scale" | "chord"
    payload: str  # JSON 字符串
    created_at: datetime = Field(default_factory=_now)


class Progress(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(default="me", index=True)
    module: str  # "notes" | "scales" | "chords" ...
    item: str
    attempts: int = 0
    correct: int = 0
    updated_at: datetime = Field(default_factory=_now)
