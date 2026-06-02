from app import theory_data


def test_load_instruments_returns_guitar():
    data = theory_data.load_all()
    ids = [i["id"] for i in data["instruments"]]
    assert "guitar-standard" in ids


def test_load_scales_has_major():
    data = theory_data.load_all()
    major = next(s for s in data["scales"] if s["id"] == "major")
    assert major["intervals"] == [0, 2, 4, 5, 7, 9, 11]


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
