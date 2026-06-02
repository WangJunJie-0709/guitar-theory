"""SQLite engine 与会话依赖。DATABASE_URL 可用环境变量覆盖（测试用）。"""
import os

from sqlmodel import Session, SQLModel, create_engine

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./guitar_theory.db")

engine = create_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False},
)


def init_db() -> None:
    import app.models  # noqa: F401  确保模型已注册
    SQLModel.metadata.create_all(engine)


def get_session():
    with Session(engine) as session:
        yield session
