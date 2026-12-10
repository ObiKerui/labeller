from io import BytesIO

from fastapi import FastAPI
from fastapi.testclient import TestClient
from PIL import Image

from rest_api.routes.images import router as images_router


def create_client(image_directory, monkeypatch):
    app = FastAPI()
    app.include_router(images_router.router)
    monkeypatch.setattr(images_router, "IMAGE_DIRECTORY", image_directory)
    return TestClient(app)


def test_get_thumbnail_preserves_aspect_ratio(tmp_path, monkeypatch):
    Image.new("RGB", (900, 450), color="blue").save(
        tmp_path / "ships_panned_01.png"
    )
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/images/ships_panned_01.png")

    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    with Image.open(BytesIO(response.content)) as thumbnail:
        assert thumbnail.size == (320, 160)


def test_get_full_image_returns_original(tmp_path, monkeypatch):
    image_path = tmp_path / "ships_panned_01.png"
    Image.new("RGB", (900, 450), color="blue").save(image_path)
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/images/ships_panned_01.png?size=full")

    assert response.status_code == 200
    assert response.content == image_path.read_bytes()


def test_get_image_returns_404_for_missing_file(tmp_path, monkeypatch):
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/images/ships_panned_99.png")

    assert response.status_code == 404


def test_get_image_rejects_unexpected_filename(tmp_path, monkeypatch):
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/images/not-an-image.png")

    assert response.status_code == 422
