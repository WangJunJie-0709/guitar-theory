from datetime import datetime, timezone


def test_report_progress_accumulates(client):
    body = {"module": "notes", "item": "string6-fret0", "correct": True}
    client.post("/api/progress", json=body)
    client.post("/api/progress", json={**body, "correct": False})

    rows = client.get("/api/progress").json()
    assert len(rows) == 1
    row = rows[0]
    assert row["attempts"] == 2
    assert row["correct"] == 1


def test_report_progress_updated_at_refreshed_on_upsert(client, monkeypatch):
    """updated_at must be set to _now() on every report, not just on insert."""
    FUTURE = datetime(2099, 1, 1, 0, 0, 0, tzinfo=timezone.utc)

    body = {"module": "notes", "item": "string6-fret1", "correct": True}
    # First post — row is created with the real default timestamp.
    client.post("/api/progress", json=body)

    # Patch _now in the router so the upsert path picks up our fixed future time.
    monkeypatch.setattr("app.routers.progress._now", lambda: FUTURE)

    # Second post — this is the upsert (update) path.
    second_resp = client.post("/api/progress", json=body).json()

    # SQLite strips timezone info on round-trip; compare year/date only to stay robust.
    returned_dt = datetime.fromisoformat(second_resp["updated_at"])
    assert returned_dt.year == FUTURE.year, (
        f"expected updated_at year={FUTURE.year} but got {returned_dt!r}; "
        "upsert path is not refreshing updated_at"
    )
