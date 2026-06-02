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
