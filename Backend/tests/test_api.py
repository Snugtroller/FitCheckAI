import io
import time

from fastapi.testclient import TestClient
from PIL import Image

from app.main import app

client = TestClient(app)


def make_image(fmt="PNG", color=(120, 90, 60)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (300, 400), color).save(buf, format=fmt)
    return buf.getvalue()


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["provider"] == "mock"


def test_rejects_non_image():
    r = client.post(
        "/api/tryon",
        files={
            "person_image": ("a.jpg", b"not an image", "image/jpeg"),
            "garment_image": ("b.png", make_image(), "image/png"),
        },
    )
    assert r.status_code == 400


def test_mock_tryon_flow():
    r = client.post(
        "/api/tryon",
        files={
            "person_image": ("me.jpg", make_image("JPEG"), "image/jpeg"),
            "garment_image": ("shirt.webp", make_image("WEBP", (10, 10, 200)), "image/webp"),
        },
    )
    assert r.status_code == 202
    job = r.json()
    assert job["mock"] is True

    # TestClient runs background tasks before returning, so it is done.
    for _ in range(10):
        job = client.get(f"/api/tryon/{job['job_id']}").json()
        if job["status"] == "completed":
            break
        time.sleep(0.5)
    assert job["status"] == "completed"

    img = client.get(job["result_url"])
    assert img.status_code == 200
    assert img.headers["x-fitcheck-mock"] == "true"

    assert client.delete(f"/api/tryon/{job['job_id']}").status_code == 204
    assert client.get(f"/api/tryon/{job['job_id']}").status_code == 404
