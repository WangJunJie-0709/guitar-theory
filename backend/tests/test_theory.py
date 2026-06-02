from app import theory_data


def test_load_instruments_returns_guitar():
    data = theory_data.load_all()
    ids = [i["id"] for i in data["instruments"]]
    assert "guitar-standard" in ids


def test_load_scales_has_major():
    data = theory_data.load_all()
    major = next(s for s in data["scales"] if s["id"] == "major")
    assert major["intervals"] == [0, 2, 4, 5, 7, 9, 11]
