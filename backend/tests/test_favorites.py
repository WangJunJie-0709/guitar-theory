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
