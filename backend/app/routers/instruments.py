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
