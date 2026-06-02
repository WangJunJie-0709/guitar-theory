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
