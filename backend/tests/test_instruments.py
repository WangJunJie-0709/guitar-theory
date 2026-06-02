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
