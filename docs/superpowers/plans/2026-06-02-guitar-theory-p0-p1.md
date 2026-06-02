# 吉他乐理学习小程序 (P0+P1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 搭建一个微信小程序 + FastAPI 后端的吉他乐理学习应用，实现指板渲染、指板音名、音阶高亮、和弦图、收藏与练习进度（P0+P1）。

**Architecture:** 后端 (FastAPI + SQLite) 作为「乐器定义 + 乐理知识」数据源并存储用户收藏/进度；前端（微信小程序）拉取知识数据后在本地用 `utils/theory.js` 完成所有指板计算与渲染。所有乐理以「半音数 0–11」表达，与乐器无关，换乐器只需后端新增一条乐器定义。

**Tech Stack:** Python 3.11+, FastAPI, SQLModel, Uvicorn, pytest, httpx (后端)；微信小程序原生框架 (WXML/WXSS/JS)，node:test 单测乐理工具函数 (前端)。

参考规格：`docs/superpowers/specs/2026-06-02-guitar-theory-design.md`

---

## File Structure

```
/Users/admin/guitar-theory/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py            # FastAPI 入口 + CORS + 路由挂载
│   │   ├── database.py        # SQLite engine + get_session 依赖
│   │   ├── models.py          # SQLModel: Favorite, Progress
│   │   ├── theory_data.py     # 启动时载入 data/*.json 到内存
│   │   ├── data/
│   │   │   ├── instruments.json
│   │   │   ├── scales.json
│   │   │   ├── chords.json
│   │   │   ├── intervals.json
│   │   │   └── modes.json
│   │   └── routers/
│   │       ├── __init__.py
│   │       ├── instruments.py
│   │       ├── theory.py
│   │       ├── favorites.py
│   │       └── progress.py
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_instruments.py
│   │   ├── test_theory.py
│   │   ├── test_favorites.py
│   │   └── test_progress.py
│   ├── requirements.txt
│   └── README.md
└── miniprogram/
    ├── project.config.json
    ├── app.json
    ├── app.js
    ├── app.wxss
    ├── utils/
    │   ├── theory.js          # 纯乐理计算（可单测）
    │   ├── theory.test.js     # node:test 单元测试
    │   └── api.js             # 后端请求封装
    ├── components/fretboard/  # 通用指板组件
    │   ├── fretboard.json
    │   ├── fretboard.wxml
    │   ├── fretboard.wxss
    │   └── fretboard.js
    └── pages/
        ├── index/             # 首页/模块导航
        ├── notes/             # 指板音名 (P0)
        ├── scales/            # 音阶 (P1)
        ├── chords/            # 和弦 (P1)
        └── favorites/         # 收藏 (P1)
```

---

# Part A — 后端 (FastAPI)

### Task A1: 后端脚手架与依赖

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/app/__init__.py` (空文件)
- Create: `backend/tests/__init__.py` (空文件)
- Create: `backend/README.md`

- [ ] **Step 1: 写 requirements.txt**

```
fastapi==0.115.0
uvicorn[standard]==0.30.6
sqlmodel==0.0.22
pytest==8.3.3
httpx==0.27.2
```

- [ ] **Step 2: 创建空包文件**

`backend/app/__init__.py` 与 `backend/tests/__init__.py` 均为空文件（内容为单行注释 `# package marker`）。

- [ ] **Step 3: 写 README.md**

```markdown
# Guitar Theory Backend

## 安装
    cd backend
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt

## 运行
    uvicorn app.main:app --reload --port 8000

接口文档: http://127.0.0.1:8000/docs

## 测试
    pytest -v
```

- [ ] **Step 4: 创建虚拟环境并安装依赖**

Run:
```bash
cd /Users/admin/guitar-theory/backend && python3 -m venv .venv && ./.venv/bin/pip install -q -r requirements.txt && echo OK
```
Expected: 末尾打印 `OK`（首次安装耗时较长）

- [ ] **Step 5: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend && git commit -m "chore(backend): scaffold FastAPI project"
```

---

### Task A2: 静态乐理知识数据 (JSON)

**Files:**
- Create: `backend/app/data/instruments.json`
- Create: `backend/app/data/scales.json`
- Create: `backend/app/data/chords.json`
- Create: `backend/app/data/intervals.json`
- Create: `backend/app/data/modes.json`

- [ ] **Step 1: instruments.json**

```json
[
  {
    "id": "guitar-standard",
    "name": "吉他（标准定弦）",
    "string_count": 6,
    "tuning": ["E4", "B3", "G3", "D3", "A2", "E2"],
    "fret_count": 22
  }
]
```

- [ ] **Step 2: scales.json**

```json
[
  { "id": "major",            "name": "大调",       "intervals": [0, 2, 4, 5, 7, 9, 11] },
  { "id": "natural_minor",    "name": "自然小调",   "intervals": [0, 2, 3, 5, 7, 8, 10] },
  { "id": "harmonic_minor",   "name": "和声小调",   "intervals": [0, 2, 3, 5, 7, 8, 11] },
  { "id": "major_pentatonic", "name": "大调五声",   "intervals": [0, 2, 4, 7, 9] },
  { "id": "minor_pentatonic", "name": "小调五声",   "intervals": [0, 3, 5, 7, 10] },
  { "id": "blues",            "name": "布鲁斯音阶", "intervals": [0, 3, 5, 6, 7, 10] }
]
```

- [ ] **Step 3: chords.json**

```json
[
  { "id": "maj",  "name": "大三和弦",   "symbol": "",     "intervals": [0, 4, 7] },
  { "id": "min",  "name": "小三和弦",   "symbol": "m",    "intervals": [0, 3, 7] },
  { "id": "dim",  "name": "减三和弦",   "symbol": "dim",  "intervals": [0, 3, 6] },
  { "id": "aug",  "name": "增三和弦",   "symbol": "aug",  "intervals": [0, 4, 8] },
  { "id": "sus2", "name": "挂二和弦",   "symbol": "sus2", "intervals": [0, 2, 7] },
  { "id": "sus4", "name": "挂四和弦",   "symbol": "sus4", "intervals": [0, 5, 7] },
  { "id": "maj7", "name": "大七和弦",   "symbol": "maj7", "intervals": [0, 4, 7, 11] },
  { "id": "min7", "name": "小七和弦",   "symbol": "m7",   "intervals": [0, 3, 7, 10] },
  { "id": "dom7", "name": "属七和弦",   "symbol": "7",    "intervals": [0, 4, 7, 10] }
]
```

- [ ] **Step 4: intervals.json**

```json
[
  { "semitones": 0,  "name": "纯一度", "short": "P1" },
  { "semitones": 1,  "name": "小二度", "short": "m2" },
  { "semitones": 2,  "name": "大二度", "short": "M2" },
  { "semitones": 3,  "name": "小三度", "short": "m3" },
  { "semitones": 4,  "name": "大三度", "short": "M3" },
  { "semitones": 5,  "name": "纯四度", "short": "P4" },
  { "semitones": 6,  "name": "三全音", "short": "TT" },
  { "semitones": 7,  "name": "纯五度", "short": "P5" },
  { "semitones": 8,  "name": "小六度", "short": "m6" },
  { "semitones": 9,  "name": "大六度", "short": "M6" },
  { "semitones": 10, "name": "小七度", "short": "m7" },
  { "semitones": 11, "name": "大七度", "short": "M7" },
  { "semitones": 12, "name": "纯八度", "short": "P8" }
]
```

- [ ] **Step 5: modes.json**

```json
[
  { "id": "ionian",     "name": "伊奥尼亚（自然大调）", "intervals": [0, 2, 4, 5, 7, 9, 11] },
  { "id": "dorian",     "name": "多利亚",             "intervals": [0, 2, 3, 5, 7, 9, 10] },
  { "id": "phrygian",   "name": "弗里几亚",           "intervals": [0, 1, 3, 5, 7, 8, 10] },
  { "id": "lydian",     "name": "利底亚",             "intervals": [0, 2, 4, 6, 7, 9, 11] },
  { "id": "mixolydian", "name": "混合利底亚",         "intervals": [0, 2, 4, 5, 7, 9, 10] },
  { "id": "aeolian",    "name": "爱奥利亚（自然小调）", "intervals": [0, 2, 3, 5, 7, 8, 10] },
  { "id": "locrian",    "name": "洛克里亚",           "intervals": [0, 1, 3, 5, 6, 8, 10] }
]
```

- [ ] **Step 6: 校验 JSON 合法**

Run:
```bash
cd /Users/admin/guitar-theory/backend && for f in app/data/*.json; do python3 -c "import json,sys; json.load(open('$f')); print('$f OK')"; done
```
Expected: 5 行均打印 `... OK`

- [ ] **Step 7: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/app/data && git commit -m "feat(backend): add music theory knowledge data"
```

---

### Task A3: 知识数据载入模块

**Files:**
- Create: `backend/app/theory_data.py`
- Test: `backend/tests/test_theory.py` (本任务先建文件，写第一个测试)

- [ ] **Step 1: 写失败测试 `tests/test_theory.py`**

```python
from app import theory_data


def test_load_instruments_returns_guitar():
    data = theory_data.load_all()
    ids = [i["id"] for i in data["instruments"]]
    assert "guitar-standard" in ids


def test_load_scales_has_major():
    data = theory_data.load_all()
    major = next(s for s in data["scales"] if s["id"] == "major")
    assert major["intervals"] == [0, 2, 4, 5, 7, 9, 11]
```

- [ ] **Step 2: 运行测试，确认失败**

Run: `cd /Users/admin/guitar-theory/backend && ./.venv/bin/pytest tests/test_theory.py -v`
Expected: FAIL，`ModuleNotFoundError` 或 `AttributeError: load_all`

- [ ] **Step 3: 实现 `app/theory_data.py`**

```python
"""启动时一次性把 data/*.json 载入内存，供路由只读访问。"""
import json
from functools import lru_cache
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"

_FILES = {
    "instruments": "instruments.json",
    "scales": "scales.json",
    "chords": "chords.json",
    "intervals": "intervals.json",
    "modes": "modes.json",
}


@lru_cache(maxsize=1)
def load_all() -> dict:
    result = {}
    for key, filename in _FILES.items():
        with open(DATA_DIR / filename, encoding="utf-8") as f:
            result[key] = json.load(f)
    return result
```

- [ ] **Step 4: 运行测试，确认通过**

Run: `cd /Users/admin/guitar-theory/backend && ./.venv/bin/pytest tests/test_theory.py -v`
Expected: 2 passed

- [ ] **Step 5: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/app/theory_data.py backend/tests/test_theory.py && git commit -m "feat(backend): load theory knowledge data into memory"
```

---

### Task A4: 数据库与用户数据模型

**Files:**
- Create: `backend/app/database.py`
- Create: `backend/app/models.py`

- [ ] **Step 1: 写 `app/models.py`**

```python
"""用户数据模型：收藏与练习进度。"""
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
```

- [ ] **Step 2: 写 `app/database.py`**

```python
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
```

- [ ] **Step 3: 冒烟验证可建表**

Run:
```bash
cd /Users/admin/guitar-theory/backend && DATABASE_URL="sqlite:///./smoke.db" ./.venv/bin/python -c "from app.database import init_db, engine; init_db(); from sqlalchemy import inspect; print(sorted(inspect(engine).get_table_names()))" && rm -f smoke.db
```
Expected: 打印 `['favorite', 'progress']`

- [ ] **Step 4: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/app/database.py backend/app/models.py && git commit -m "feat(backend): add SQLite models for favorites and progress"
```

---

### Task A5: 测试夹具 conftest

**Files:**
- Create: `backend/tests/conftest.py`

- [ ] **Step 1: 写 `tests/conftest.py`**

```python
"""测试夹具：每个测试用独立的内存 SQLite，并提供 TestClient。"""
import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session, SQLModel, create_engine
from sqlmodel.pool import StaticPool


@pytest.fixture(name="client")
def client_fixture():
    from app.database import get_session
    from app.main import app

    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    SQLModel.metadata.create_all(engine)

    def get_session_override():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_session] = get_session_override
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
```

- [ ] **Step 2: 暂不运行（依赖 main.py，见 Task A9 一起验证）**

无单独命令。

- [ ] **Step 3: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/tests/conftest.py && git commit -m "test(backend): add pytest fixtures with in-memory sqlite"
```

---

### Task A6: instruments 路由

**Files:**
- Create: `backend/app/routers/__init__.py` (空 `# package marker`)
- Create: `backend/app/routers/instruments.py`
- Test: `backend/tests/test_instruments.py`

- [ ] **Step 1: 写失败测试 `tests/test_instruments.py`**

```python
def test_list_instruments(client):
    resp = client.get("/api/instruments")
    assert resp.status_code == 200
    ids = [i["id"] for i in resp.json()]
    assert "guitar-standard" in ids


def test_get_instrument_by_id(client):
    resp = client.get("/api/instruments/guitar-standard")
    assert resp.status_code == 200
    body = resp.json()
    assert body["string_count"] == 6
    assert body["tuning"][0] == "E4"


def test_get_unknown_instrument_404(client):
    resp = client.get("/api/instruments/does-not-exist")
    assert resp.status_code == 404
```

- [ ] **Step 2: 写 `app/routers/instruments.py`**

```python
from fastapi import APIRouter, HTTPException

from app import theory_data

router = APIRouter(prefix="/api/instruments", tags=["instruments"])


@router.get("")
def list_instruments():
    return theory_data.load_all()["instruments"]


@router.get("/{instrument_id}")
def get_instrument(instrument_id: str):
    for inst in theory_data.load_all()["instruments"]:
        if inst["id"] == instrument_id:
            return inst
    raise HTTPException(status_code=404, detail="instrument not found")
```

- [ ] **Step 3: 运行测试（需 main.py，先跳过单跑，见 A9）**

本任务测试将在 Task A9 完成 main.py 后随全量运行。无单独命令。

- [ ] **Step 4: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/app/routers/__init__.py backend/app/routers/instruments.py backend/tests/test_instruments.py && git commit -m "feat(backend): instruments router"
```

---

### Task A7: theory 路由

**Files:**
- Create: `backend/app/routers/theory.py`
- Modify: `backend/tests/test_theory.py`（追加端点测试）

- [ ] **Step 1: 追加失败测试到 `tests/test_theory.py`**

```python
def test_get_scales_endpoint(client):
    resp = client.get("/api/theory/scales")
    assert resp.status_code == 200
    assert any(s["id"] == "major" for s in resp.json())


def test_get_chords_endpoint(client):
    resp = client.get("/api/theory/chords")
    assert resp.status_code == 200
    assert any(c["id"] == "maj7" for c in resp.json())


def test_get_intervals_endpoint(client):
    resp = client.get("/api/theory/intervals")
    assert resp.status_code == 200
    assert len(resp.json()) == 13  # 0..12 半音
```

- [ ] **Step 2: 写 `app/routers/theory.py`**

```python
from fastapi import APIRouter

from app import theory_data

router = APIRouter(prefix="/api/theory", tags=["theory"])


@router.get("/scales")
def get_scales():
    return theory_data.load_all()["scales"]


@router.get("/chords")
def get_chords():
    return theory_data.load_all()["chords"]


@router.get("/intervals")
def get_intervals():
    return theory_data.load_all()["intervals"]


@router.get("/modes")
def get_modes():
    return theory_data.load_all()["modes"]
```

- [ ] **Step 3: 运行（随 A9 全量验证）**

无单独命令。

- [ ] **Step 4: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/app/routers/theory.py backend/tests/test_theory.py && git commit -m "feat(backend): theory router"
```

---

### Task A8: favorites 与 progress 路由

**Files:**
- Create: `backend/app/routers/favorites.py`
- Create: `backend/app/routers/progress.py`
- Test: `backend/tests/test_favorites.py`
- Test: `backend/tests/test_progress.py`

- [ ] **Step 1: 写失败测试 `tests/test_favorites.py`**

```python
def test_create_and_list_favorite(client):
    payload = {"type": "scale", "payload": {"root": "C", "scale": "major"}}
    resp = client.post("/api/favorites", json=payload)
    assert resp.status_code == 200
    created = resp.json()
    assert created["id"] > 0
    assert created["type"] == "scale"

    listed = client.get("/api/favorites").json()
    assert len(listed) == 1
    assert listed[0]["payload"]["root"] == "C"


def test_delete_favorite(client):
    created = client.post(
        "/api/favorites", json={"type": "chord", "payload": {"root": "A", "chord": "min"}}
    ).json()
    resp = client.delete(f"/api/favorites/{created['id']}")
    assert resp.status_code == 200
    assert client.get("/api/favorites").json() == []


def test_delete_unknown_favorite_404(client):
    assert client.delete("/api/favorites/999").status_code == 404
```

- [ ] **Step 2: 写失败测试 `tests/test_progress.py`**

```python
def test_report_progress_accumulates(client):
    body = {"module": "notes", "item": "string6-fret0", "correct": True}
    client.post("/api/progress", json=body)
    client.post("/api/progress", json={**body, "correct": False})

    rows = client.get("/api/progress").json()
    assert len(rows) == 1
    row = rows[0]
    assert row["attempts"] == 2
    assert row["correct"] == 1
```

- [ ] **Step 3: 写 `app/routers/favorites.py`**

```python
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
```

- [ ] **Step 4: 写 `app/routers/progress.py`**

```python
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlmodel import Session, select

from app.database import get_session
from app.models import Progress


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
    session.add(row)
    session.commit()
    session.refresh(row)
    return _to_out(row)
```

- [ ] **Step 5: 运行（随 A9 全量验证）**

无单独命令。

- [ ] **Step 6: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/app/routers/favorites.py backend/app/routers/progress.py backend/tests/test_favorites.py backend/tests/test_progress.py && git commit -m "feat(backend): favorites and progress routers"
```

---

### Task A9: FastAPI 入口装配 + 全量测试

**Files:**
- Create: `backend/app/main.py`

- [ ] **Step 1: 写 `app/main.py`**

```python
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import favorites, instruments, progress, theory


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Guitar Theory API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(instruments.router)
app.include_router(theory.router)
app.include_router(favorites.router)
app.include_router(progress.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
```

- [ ] **Step 2: 运行全部后端测试，确认通过**

Run: `cd /Users/admin/guitar-theory/backend && ./.venv/bin/pytest -v`
Expected: 全部 PASS（instruments 3 + theory 5 + favorites 3 + progress 1 = 12 passed）

- [ ] **Step 3: 启动服务冒烟验证**

Run:
```bash
cd /Users/admin/guitar-theory/backend && ./.venv/bin/uvicorn app.main:app --port 8000 & sleep 3 && curl -s http://127.0.0.1:8000/api/instruments | head -c 120; echo; curl -s http://127.0.0.1:8000/api/health; kill %1
```
Expected: 打印乐器 JSON 片段 + `{"status":"ok"}`

- [ ] **Step 4: 把生成的 db 文件加入 .gitignore**

创建 `backend/.gitignore`：
```
.venv/
*.db
__pycache__/
.pytest_cache/
```

- [ ] **Step 5: 提交**

```bash
cd /Users/admin/guitar-theory && git add backend/app/main.py backend/.gitignore && git commit -m "feat(backend): wire FastAPI app and pass full test suite"
```

---

# Part B — 前端 (微信小程序)

> 说明：微信小程序的 WXML/WXSS 渲染需在「微信开发者工具」中手动预览验证；纯逻辑 `utils/theory.js` 用 `node:test` 做自动化单测（无需额外依赖）。后端地址默认 `http://127.0.0.1:8000`，开发者工具需勾选「不校验合法域名」。

### Task B1: 乐理计算核心 `theory.js`（TDD）

**Files:**
- Create: `miniprogram/utils/theory.js`
- Test: `miniprogram/utils/theory.test.js`

- [ ] **Step 1: 写失败测试 `utils/theory.test.js`**

```javascript
const test = require('node:test');
const assert = require('node:assert');
const T = require('./theory.js');

test('pitchClass 解析音名', () => {
  assert.strictEqual(T.pitchClass('C'), 0);
  assert.strictEqual(T.pitchClass('E4'), 4);
  assert.strictEqual(T.pitchClass('A#3'), 10);
  assert.strictEqual(T.pitchClass('Bb3'), 10); // 等音
});

test('midiOf 计算 MIDI 号', () => {
  assert.strictEqual(T.midiOf('C4'), 60);
  assert.strictEqual(T.midiOf('E2'), 40);
});

test('noteAtFret 推算品上的音', () => {
  assert.strictEqual(T.noteAtFret('E2', 0), 'E2');
  assert.strictEqual(T.noteAtFret('E2', 5), 'A2');
  assert.strictEqual(T.noteAtFret('E2', 12), 'E3');
});

test('scalePitchClasses 计算音阶音级集合', () => {
  assert.deepStrictEqual(
    T.scalePitchClasses('C', [0, 2, 4, 5, 7, 9, 11]),
    [0, 2, 4, 5, 7, 9, 11]
  );
  assert.deepStrictEqual(
    T.scalePitchClasses('A', [0, 3, 5, 7, 10]),
    [9, 0, 2, 4, 7]
  );
});

test('buildFretboard 返回每弦每品的音', () => {
  const inst = { tuning: ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'], fret_count: 12 };
  const fb = T.buildFretboard(inst);
  assert.strictEqual(fb.length, 6);
  assert.strictEqual(fb[5][0].note, 'E2'); // 6弦空弦
  assert.strictEqual(fb[5][0].pc, 4);
  assert.strictEqual(fb[5].length, 13); // 0..12
});

test('highlightPositions 标记命中音级与根音', () => {
  const inst = { tuning: ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'], fret_count: 12 };
  const pcs = T.scalePitchClasses('E', [0, 3, 5, 7, 10]); // E 小调五声
  const fb = T.highlightPositions(inst, pcs, T.pitchClass('E'));
  const open6 = fb[5][0];
  assert.strictEqual(open6.active, true);
  assert.strictEqual(open6.isRoot, true);
});
```

- [ ] **Step 2: 运行测试，确认失败**

Run: `cd /Users/admin/guitar-theory/miniprogram/utils && node --test`
Expected: FAIL（`Cannot find module './theory.js'`）

- [ ] **Step 3: 实现 `utils/theory.js`**

```javascript
// 纯乐理计算工具。C=0, C#=1, ... B=11。与乐器无关。
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BASE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// 解析 "A#3" / "Bb3" / "E4" / "C" -> 音级 0..11
function pitchClass(name) {
  const letter = name[0].toUpperCase();
  let pc = BASE_PC[letter];
  let i = 1;
  while (i < name.length && (name[i] === '#' || name[i] === 'b')) {
    pc += name[i] === '#' ? 1 : -1;
    i++;
  }
  return ((pc % 12) + 12) % 12;
}

// 提取八度数（无则默认 4）
function octaveOf(name) {
  const m = name.match(/(-?\d+)$/);
  return m ? parseInt(m[1], 10) : 4;
}

// MIDI 号：C4 = 60
function midiOf(name) {
  return (octaveOf(name) + 1) * 12 + pitchClass(name);
}

// MIDI -> 音名（升号体系）
function noteNameFromMidi(midi) {
  const pc = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return NOTE_NAMES[pc] + octave;
}

// 某空弦音 + 品格数 -> 音名
function noteAtFret(openNote, fret) {
  return noteNameFromMidi(midiOf(openNote) + fret);
}

// 根音名 + 半音公式 -> 音级集合
function scalePitchClasses(root, intervals) {
  const r = pitchClass(root);
  return intervals.map((i) => (r + i) % 12);
}

// 构建指板：返回 [弦][品] = { note, pc, fret }
function buildFretboard(instrument) {
  return instrument.tuning.map((open) => {
    const cells = [];
    for (let fret = 0; fret <= instrument.fret_count; fret++) {
      const note = noteAtFret(open, fret);
      cells.push({ note, pc: pitchClass(note), fret });
    }
    return cells;
  });
}

// 在指板上标记命中音级；rootPc 命中则 isRoot=true
function highlightPositions(instrument, pitchClasses, rootPc) {
  const set = new Set(pitchClasses);
  return buildFretboard(instrument).map((string) =>
    string.map((cell) => ({
      ...cell,
      active: set.has(cell.pc),
      isRoot: cell.pc === rootPc,
      name: NOTE_NAMES[cell.pc],
    }))
  );
}

module.exports = {
  NOTE_NAMES,
  pitchClass,
  octaveOf,
  midiOf,
  noteNameFromMidi,
  noteAtFret,
  scalePitchClasses,
  buildFretboard,
  highlightPositions,
};
```

- [ ] **Step 4: 运行测试，确认通过**

Run: `cd /Users/admin/guitar-theory/miniprogram/utils && node --test`
Expected: 6 tests pass

- [ ] **Step 5: 提交**

```bash
cd /Users/admin/guitar-theory && git add miniprogram/utils/theory.js miniprogram/utils/theory.test.js && git commit -m "feat(miniprogram): core music theory utils with tests"
```

---

### Task B2: 小程序基础配置 + API 封装

**Files:**
- Create: `miniprogram/project.config.json`
- Create: `miniprogram/app.json`
- Create: `miniprogram/app.js`
- Create: `miniprogram/app.wxss`
- Create: `miniprogram/utils/api.js`

- [ ] **Step 1: 写 `project.config.json`**

```json
{
  "compileType": "miniprogram",
  "libVersion": "3.0.0",
  "appid": "touristappid",
  "projectname": "guitar-theory",
  "setting": {
    "urlCheck": false,
    "es6": true,
    "minified": true
  }
}
```

- [ ] **Step 2: 写 `app.json`**

```json
{
  "pages": [
    "pages/index/index",
    "pages/notes/notes",
    "pages/scales/scales",
    "pages/chords/chords",
    "pages/favorites/favorites"
  ],
  "window": {
    "navigationBarTitleText": "吉他乐理",
    "navigationBarBackgroundColor": "#3b2f2f",
    "navigationBarTextStyle": "white",
    "backgroundColor": "#f5f2ea"
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
```

- [ ] **Step 3: 写 `sitemap.json`**

创建 `miniprogram/sitemap.json`：
```json
{ "rules": [{ "action": "allow", "page": "*" }] }
```

- [ ] **Step 4: 写 `app.js`**

```javascript
App({
  globalData: {
    baseUrl: 'http://127.0.0.1:8000',
    userId: 'me',
  },
});
```

- [ ] **Step 5: 写 `app.wxss`**

```css
page {
  background: #f5f2ea;
  font-family: -apple-system, "PingFang SC", sans-serif;
  color: #2b2b2b;
}
.container { padding: 24rpx; }
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.06);
}
.title { font-size: 34rpx; font-weight: 600; margin-bottom: 16rpx; }
.btn-primary { background: #8a5a2b; color: #fff; }
```

- [ ] **Step 6: 写 `utils/api.js`**

```javascript
const app = getApp();

function request(method, path, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: app.globalData.baseUrl + path,
      method,
      data,
      header: { 'content-type': 'application/json' },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(res.data);
        else reject(res);
      },
      fail: reject,
    });
  });
}

module.exports = {
  getInstrument: (id) => request('GET', `/api/instruments/${id}`),
  getScales: () => request('GET', '/api/theory/scales'),
  getChords: () => request('GET', '/api/theory/chords'),
  listFavorites: () => request('GET', `/api/favorites?user_id=${app.globalData.userId}`),
  addFavorite: (type, payload) =>
    request('POST', '/api/favorites', { type, payload, user_id: app.globalData.userId }),
  deleteFavorite: (id) => request('DELETE', `/api/favorites/${id}`),
  reportProgress: (module, item, correct) =>
    request('POST', '/api/progress', { module, item, correct, user_id: app.globalData.userId }),
};
```

- [ ] **Step 7: 提交**

```bash
cd /Users/admin/guitar-theory && git add miniprogram/project.config.json miniprogram/app.json miniprogram/sitemap.json miniprogram/app.js miniprogram/app.wxss miniprogram/utils/api.js && git commit -m "feat(miniprogram): base config and api wrapper"
```

---

### Task B3: 通用指板组件 Fretboard

**Files:**
- Create: `miniprogram/components/fretboard/fretboard.json`
- Create: `miniprogram/components/fretboard/fretboard.wxml`
- Create: `miniprogram/components/fretboard/fretboard.wxss`
- Create: `miniprogram/components/fretboard/fretboard.js`

- [ ] **Step 1: 写 `fretboard.json`**

```json
{ "component": true, "usingComponents": {} }
```

- [ ] **Step 2: 写 `fretboard.js`**

```javascript
const T = require('../../utils/theory.js');

Component({
  properties: {
    instrument: { type: Object, value: null },
    // 要高亮的音级数组（pc 0..11），空数组表示不高亮
    activePcs: { type: Array, value: [] },
    rootPc: { type: Number, value: -1 },
    // 是否在格点显示音名
    showNames: { type: Boolean, value: true },
    maxFret: { type: Number, value: 12 },
  },
  data: { grid: [], frets: [] },
  observers: {
    'instrument, activePcs, rootPc, maxFret': function (inst) {
      if (!inst || !inst.tuning) return;
      const limited = { tuning: inst.tuning, fret_count: this.data.maxFret };
      const grid = T.highlightPositions(limited, this.data.activePcs, this.data.rootPc);
      const frets = [];
      for (let f = 0; f <= this.data.maxFret; f++) frets.push(f);
      this.setData({ grid, frets });
    },
  },
  methods: {
    onTapCell(e) {
      const { s, f } = e.currentTarget.dataset;
      const cell = this.data.grid[s][f];
      this.triggerEvent('cellTap', { string: s, fret: f, cell });
    },
  },
});
```

- [ ] **Step 3: 写 `fretboard.wxml`**

```xml
<view class="fb">
  <view class="fb-row fb-fretnums">
    <view class="fb-open">0</view>
    <view wx:for="{{frets}}" wx:key="*this" wx:if="{{item > 0}}" class="fb-fretnum">{{item}}</view>
  </view>
  <view wx:for="{{grid}}" wx:for-index="si" wx:for-item="string" wx:key="si" class="fb-row">
    <view
      wx:for="{{string}}" wx:for-index="fi" wx:for-item="cell" wx:key="fi"
      class="fb-cell {{fi===0 ? 'fb-open-cell' : ''}}"
      data-s="{{si}}" data-f="{{fi}}" bindtap="onTapCell">
      <view wx:if="{{cell.active}}" class="dot {{cell.isRoot ? 'dot-root' : ''}}">
        <text wx:if="{{showNames}}">{{cell.name}}</text>
      </view>
    </view>
  </view>
</view>
```

- [ ] **Step 4: 写 `fretboard.wxss`**

```css
.fb { background: #c8a06a; padding: 12rpx; border-radius: 12rpx; overflow-x: auto; }
.fb-row { display: flex; align-items: center; }
.fb-fretnums { margin-bottom: 6rpx; }
.fb-fretnum, .fb-open { width: 72rpx; text-align: center; font-size: 22rpx; color: #4a3520; }
.fb-open { width: 72rpx; }
.fb-cell {
  width: 72rpx; height: 64rpx;
  border-right: 2rpx solid #6b4f2a;
  border-bottom: 2rpx solid #6b4f2a;
  display: flex; align-items: center; justify-content: center;
}
.fb-open-cell { border-right: 6rpx solid #2b2b2b; background: #d9bd8c; }
.dot {
  width: 52rpx; height: 52rpx; border-radius: 50%;
  background: #3b6ea5; color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 22rpx;
}
.dot-root { background: #b5341f; }
```

- [ ] **Step 5: 在微信开发者工具中验证（手动）**

打开微信开发者工具 → 导入 `/Users/admin/guitar-theory/miniprogram` → 待 Task B4 接入页面后预览。本步无需命令，确认无编译报错即可。

- [ ] **Step 6: 提交**

```bash
cd /Users/admin/guitar-theory && git add miniprogram/components/fretboard && git commit -m "feat(miniprogram): reusable fretboard component"
```

---

### Task B4: 首页导航 + 指板音名页 (P0)

**Files:**
- Create: `miniprogram/pages/index/index.{json,wxml,wxss,js}`
- Create: `miniprogram/pages/notes/notes.{json,wxml,wxss,js}`

- [ ] **Step 1: 写 `pages/index/index.json`**

```json
{ "navigationBarTitleText": "吉他乐理" }
```

- [ ] **Step 2: 写 `pages/index/index.wxml`**

```xml
<view class="container">
  <view class="card title">🎸 吉他乐理学习</view>
  <view class="card" bindtap="go" data-url="/pages/notes/notes">指板音名 · 记忆每根弦的音</view>
  <view class="card" bindtap="go" data-url="/pages/scales/scales">音阶 · 指板高亮</view>
  <view class="card" bindtap="go" data-url="/pages/chords/chords">和弦 · 构成与指板位置</view>
  <view class="card" bindtap="go" data-url="/pages/favorites/favorites">我的收藏</view>
</view>
```

- [ ] **Step 3: 写 `pages/index/index.js`**

```javascript
Page({
  go(e) {
    wx.navigateTo({ url: e.currentTarget.dataset.url });
  },
});
```

- [ ] **Step 4: 写 `pages/index/index.wxss`**

```css
.card { font-size: 30rpx; }
```

- [ ] **Step 5: 写 `pages/notes/notes.json`**

```json
{
  "navigationBarTitleText": "指板音名",
  "usingComponents": { "fretboard": "/components/fretboard/fretboard" }
}
```

- [ ] **Step 6: 写 `pages/notes/notes.js`**

```javascript
const api = require('../../utils/api.js');

Page({
  data: { instrument: null, showNames: true },
  onLoad() {
    api.getInstrument('guitar-standard').then((inst) => this.setData({ instrument: inst }));
  },
  toggleNames() {
    this.setData({ showNames: !this.data.showNames });
  },
});
```

- [ ] **Step 7: 写 `pages/notes/notes.wxml`**

```xml
<view class="container">
  <view class="card">
    <view class="title">指板音名</view>
    <button size="mini" class="btn-primary" bindtap="toggleNames">
      {{showNames ? '隐藏音名（自测）' : '显示音名'}}
    </button>
  </view>
  <view class="card" wx:if="{{instrument}}">
    <fretboard instrument="{{instrument}}" activePcs="{{[0,1,2,3,4,5,6,7,8,9,10,11]}}"
      rootPc="{{-1}}" showNames="{{showNames}}" maxFret="{{12}}" />
  </view>
</view>
```

- [ ] **Step 8: 写 `pages/notes/notes.wxss`**

```css
.title { margin-bottom: 12rpx; }
```

- [ ] **Step 9: 手动验证**

启动后端 (`uvicorn app.main:app --port 8000`)，在微信开发者工具中打开首页 → 点「指板音名」→ 应看到 6×12 指板每格显示音名，点按钮可隐藏/显示。

- [ ] **Step 10: 提交**

```bash
cd /Users/admin/guitar-theory && git add miniprogram/pages/index miniprogram/pages/notes && git commit -m "feat(miniprogram): index nav and fretboard notes page (P0)"
```

---

### Task B5: 音阶页 (P1)

**Files:**
- Create: `miniprogram/pages/scales/scales.{json,wxml,wxss,js}`

- [ ] **Step 1: 写 `pages/scales/scales.json`**

```json
{
  "navigationBarTitleText": "音阶",
  "usingComponents": { "fretboard": "/components/fretboard/fretboard" }
}
```

- [ ] **Step 2: 写 `pages/scales/scales.js`**

```javascript
const api = require('../../utils/api.js');
const T = require('../../utils/theory.js');

const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

Page({
  data: {
    instrument: null,
    scales: [],
    roots: ROOTS,
    rootIndex: 0,
    scaleIndex: 0,
    activePcs: [],
    rootPc: 0,
  },
  onLoad() {
    Promise.all([api.getInstrument('guitar-standard'), api.getScales()]).then(
      ([inst, scales]) => {
        this.setData({ instrument: inst, scales }, this.recompute);
      }
    );
  },
  onRootChange(e) {
    this.setData({ rootIndex: +e.detail.value }, this.recompute);
  },
  onScaleChange(e) {
    this.setData({ scaleIndex: +e.detail.value }, this.recompute);
  },
  recompute() {
    const root = this.data.roots[this.data.rootIndex];
    const scale = this.data.scales[this.data.scaleIndex];
    if (!scale) return;
    const pcs = T.scalePitchClasses(root, scale.intervals);
    this.setData({ activePcs: pcs, rootPc: T.pitchClass(root) });
  },
  favorite() {
    const root = this.data.roots[this.data.rootIndex];
    const scale = this.data.scales[this.data.scaleIndex];
    api.addFavorite('scale', { root, scale: scale.id, name: scale.name }).then(() => {
      wx.showToast({ title: '已收藏' });
    });
  },
});
```

- [ ] **Step 3: 写 `pages/scales/scales.wxml`**

```xml
<view class="container">
  <view class="card">
    <view class="title">音阶</view>
    <view class="row">
      <text class="lbl">根音</text>
      <picker range="{{roots}}" value="{{rootIndex}}" bindchange="onRootChange">
        <view class="picker">{{roots[rootIndex]}}</view>
      </picker>
    </view>
    <view class="row">
      <text class="lbl">类型</text>
      <picker range="{{scales}}" range-key="name" value="{{scaleIndex}}" bindchange="onScaleChange">
        <view class="picker">{{scales[scaleIndex].name}}</view>
      </picker>
    </view>
    <button size="mini" class="btn-primary" bindtap="favorite">收藏此音阶</button>
  </view>
  <view class="card" wx:if="{{instrument}}">
    <fretboard instrument="{{instrument}}" activePcs="{{activePcs}}"
      rootPc="{{rootPc}}" showNames="{{true}}" maxFret="{{12}}" />
  </view>
</view>
```

- [ ] **Step 4: 写 `pages/scales/scales.wxss`**

```css
.row { display: flex; align-items: center; margin-bottom: 16rpx; }
.lbl { width: 90rpx; color: #6b4f2a; }
.picker {
  padding: 10rpx 24rpx; background: #f0e9da; border-radius: 8rpx; min-width: 160rpx;
}
```

- [ ] **Step 5: 手动验证**

进入「音阶」页，切换根音/类型，指板高亮应随之变化，根音为红点；点「收藏」应 toast「已收藏」。

- [ ] **Step 6: 提交**

```bash
cd /Users/admin/guitar-theory && git add miniprogram/pages/scales && git commit -m "feat(miniprogram): scales page with fretboard highlight (P1)"
```

---

### Task B6: 和弦页 (P1)

**Files:**
- Create: `miniprogram/pages/chords/chords.{json,wxml,wxss,js}`

- [ ] **Step 1: 写 `pages/chords/chords.json`**

```json
{
  "navigationBarTitleText": "和弦",
  "usingComponents": { "fretboard": "/components/fretboard/fretboard" }
}
```

- [ ] **Step 2: 写 `pages/chords/chords.js`**

```javascript
const api = require('../../utils/api.js');
const T = require('../../utils/theory.js');

const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

Page({
  data: {
    instrument: null,
    chords: [],
    roots: ROOTS,
    rootIndex: 0,
    chordIndex: 0,
    activePcs: [],
    rootPc: 0,
    noteNames: [],
  },
  onLoad() {
    Promise.all([api.getInstrument('guitar-standard'), api.getChords()]).then(
      ([inst, chords]) => {
        this.setData({ instrument: inst, chords }, this.recompute);
      }
    );
  },
  onRootChange(e) {
    this.setData({ rootIndex: +e.detail.value }, this.recompute);
  },
  onChordChange(e) {
    this.setData({ chordIndex: +e.detail.value }, this.recompute);
  },
  recompute() {
    const root = this.data.roots[this.data.rootIndex];
    const chord = this.data.chords[this.data.chordIndex];
    if (!chord) return;
    const pcs = T.scalePitchClasses(root, chord.intervals);
    const noteNames = pcs.map((pc) => T.NOTE_NAMES[pc]);
    this.setData({ activePcs: pcs, rootPc: T.pitchClass(root), noteNames });
  },
  favorite() {
    const root = this.data.roots[this.data.rootIndex];
    const chord = this.data.chords[this.data.chordIndex];
    api.addFavorite('chord', { root, chord: chord.id, name: root + chord.symbol }).then(() => {
      wx.showToast({ title: '已收藏' });
    });
  },
});
```

- [ ] **Step 3: 写 `pages/chords/chords.wxml`**

```xml
<view class="container">
  <view class="card">
    <view class="title">和弦</view>
    <view class="row">
      <text class="lbl">根音</text>
      <picker range="{{roots}}" value="{{rootIndex}}" bindchange="onRootChange">
        <view class="picker">{{roots[rootIndex]}}</view>
      </picker>
    </view>
    <view class="row">
      <text class="lbl">类型</text>
      <picker range="{{chords}}" range-key="name" value="{{chordIndex}}" bindchange="onChordChange">
        <view class="picker">{{chords[chordIndex].name}}</view>
      </picker>
    </view>
    <view class="notes">构成音：{{noteNames}}</view>
    <button size="mini" class="btn-primary" bindtap="favorite">收藏此和弦</button>
  </view>
  <view class="card" wx:if="{{instrument}}">
    <fretboard instrument="{{instrument}}" activePcs="{{activePcs}}"
      rootPc="{{rootPc}}" showNames="{{true}}" maxFret="{{12}}" />
  </view>
</view>
```

- [ ] **Step 4: 写 `pages/chords/chords.wxss`**

```css
.row { display: flex; align-items: center; margin-bottom: 16rpx; }
.lbl { width: 90rpx; color: #6b4f2a; }
.picker { padding: 10rpx 24rpx; background: #f0e9da; border-radius: 8rpx; min-width: 160rpx; }
.notes { margin: 12rpx 0; color: #3b6ea5; font-size: 28rpx; }
```

- [ ] **Step 5: 手动验证**

进入「和弦」页，切换根音/类型，「构成音」文字与指板高亮应同步更新；收藏可用。

- [ ] **Step 6: 提交**

```bash
cd /Users/admin/guitar-theory && git add miniprogram/pages/chords && git commit -m "feat(miniprogram): chords page with notes and fretboard (P1)"
```

---

### Task B7: 收藏页 (P1)

**Files:**
- Create: `miniprogram/pages/favorites/favorites.{json,wxml,wxss,js}`

- [ ] **Step 1: 写 `pages/favorites/favorites.json`**

```json
{ "navigationBarTitleText": "我的收藏" }
```

- [ ] **Step 2: 写 `pages/favorites/favorites.js`**

```javascript
const api = require('../../utils/api.js');

Page({
  data: { items: [] },
  onShow() {
    this.load();
  },
  load() {
    api.listFavorites().then((items) => this.setData({ items }));
  },
  remove(e) {
    const id = e.currentTarget.dataset.id;
    api.deleteFavorite(id).then(() => this.load());
  },
});
```

- [ ] **Step 3: 写 `pages/favorites/favorites.wxml`**

```xml
<view class="container">
  <view class="card title">我的收藏</view>
  <view wx:if="{{items.length === 0}}" class="card empty">还没有收藏，去音阶/和弦页添加吧～</view>
  <view wx:for="{{items}}" wx:key="id" class="card fav-item">
    <view>
      <view class="fav-name">{{item.payload.name}}</view>
      <view class="fav-type">{{item.type === 'scale' ? '音阶' : '和弦'}} · {{item.payload.root}}</view>
    </view>
    <view class="del" data-id="{{item.id}}" bindtap="remove">删除</view>
  </view>
</view>
```

- [ ] **Step 4: 写 `pages/favorites/favorites.wxss`**

```css
.fav-item { display: flex; justify-content: space-between; align-items: center; }
.fav-name { font-size: 32rpx; font-weight: 600; }
.fav-type { font-size: 24rpx; color: #8a7a5a; margin-top: 6rpx; }
.del { color: #b5341f; font-size: 28rpx; }
.empty { color: #8a7a5a; }
```

- [ ] **Step 5: 手动验证**

先在音阶/和弦页收藏几项 → 进入「我的收藏」应列出，点「删除」后该项消失。

- [ ] **Step 6: 提交**

```bash
cd /Users/admin/guitar-theory && git add miniprogram/pages/favorites && git commit -m "feat(miniprogram): favorites page (P1)"
```

---

### Task B8: 端到端联调 + 顶层文档

**Files:**
- Create: `/Users/admin/guitar-theory/README.md`

- [ ] **Step 1: 写顶层 `README.md`**

```markdown
# 吉他乐理学习小程序

微信小程序 + FastAPI 后端，学习吉他乐理（指板音名 / 音阶 / 和弦 / 收藏）。
架构可扩展到其他乐器（后端新增一条乐器定义即可）。

## 启动后端
    cd backend
    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000
接口文档：http://127.0.0.1:8000/docs

## 打开小程序
1. 用微信开发者工具导入 `miniprogram/` 目录（测试号 appid）
2. 详情 → 本地设置 → 勾选「不校验合法域名…」（因后端是 http 本地地址）
3. 预览首页 → 各功能页

## 前端逻辑单测
    cd miniprogram/utils && node --test
```

- [ ] **Step 2: 全链路冒烟**

启动后端后，开发者工具中依次走查：首页 → 指板音名（显示/隐藏）→ 音阶（切换+收藏）→ 和弦（切换+收藏）→ 收藏（查看+删除）。全部正常即通过。

- [ ] **Step 3: 后端测试 + 前端单测回归**

Run:
```bash
cd /Users/admin/guitar-theory/backend && ./.venv/bin/pytest -q && cd ../miniprogram/utils && node --test
```
Expected: 后端 12 passed；前端 6 tests pass

- [ ] **Step 4: 提交**

```bash
cd /Users/admin/guitar-theory && git add README.md && git commit -m "docs: top-level README and e2e checklist"
```

---

## Self-Review 备注（已核对）

- **Spec 覆盖**：指板渲染 (B3)、指板音名 P0 (B4)、音阶 P1 (B5)、和弦 P1 (B6)、收藏/进度后端 (A8) + 收藏页 (B7)；乐器抽象贯穿 theory.js 与 instruments 数据；API 端点 A6–A8 覆盖 spec §5（intervals/modes 数据与端点已在 A2/A7 提供，供 P2 使用）。
- **进度上报**：后端 `/api/progress` 已实现并测试 (A8)；前端练习 UI 的进度上报留待 P2 练习模块接入（当前 P0/P1 页面以浏览为主，符合分期）。
- **P2/P3（音程、调性和声、练耳）**：不在本计划，后续各自出计划。
- **类型一致性**：`highlightPositions(instrument, pitchClasses, rootPc)`、`scalePitchClasses(root, intervals)`、`buildFretboard(instrument)` 在组件与页面中签名一致；后端 `FavoriteIn{type,payload,user_id}`、`ProgressIn{module,item,correct,user_id}` 与前端 `api.js` 调用一致。
```
