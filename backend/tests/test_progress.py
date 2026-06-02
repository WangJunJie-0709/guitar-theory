def test_report_progress_accumulates(client):
    body = {"module": "notes", "item": "string6-fret0", "correct": True}
    client.post("/api/progress", json=body)
    client.post("/api/progress", json={**body, "correct": False})

    rows = client.get("/api/progress").json()
    assert len(rows) == 1
    row = rows[0]
    assert row["attempts"] == 2
    assert row["correct"] == 1
