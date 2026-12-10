import json

from fastapi import FastAPI
from fastapi.testclient import TestClient

from rest_api.routes.datasets import router as datasets_router


def create_client(dataset_directory, monkeypatch):
    app = FastAPI()
    app.include_router(datasets_router.router)
    monkeypatch.setattr(datasets_router, "DATASET_DIRECTORY", dataset_directory)
    return TestClient(app)


def write_dataset(path, image_count):
    path.write_text(
        json.dumps(
            {
                "info": {
                    "name": path.stem.title(),
                    "description": f"{path.stem} dataset",
                },
                "images": [{"id": image_id} for image_id in range(image_count)],
                "annotations": [],
                "categories": [],
            }
        ),
        encoding="utf-8",
    )


def test_list_datasets_returns_sorted_summaries(tmp_path, monkeypatch):
    write_dataset(tmp_path / "zeta.json", 3)
    write_dataset(tmp_path / "alpha.json", 2)
    (tmp_path / "not-a-dataset.txt").write_text("ignored", encoding="utf-8")
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/datasets")

    assert response.status_code == 200
    assert response.json() == [
        {
            "id": "alpha",
            "name": "Alpha",
            "description": "alpha dataset",
            "image_count": 2,
        },
        {
            "id": "zeta",
            "name": "Zeta",
            "description": "zeta dataset",
            "image_count": 3,
        },
    ]


def test_get_dataset_returns_full_coco_document(tmp_path, monkeypatch):
    dataset_path = tmp_path / "ships.json"
    write_dataset(dataset_path, 2)
    expected = json.loads(dataset_path.read_text(encoding="utf-8"))
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/datasets/ships")

    assert response.status_code == 200
    assert response.json() == expected


def test_get_dataset_returns_404_for_missing_dataset(tmp_path, monkeypatch):
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/datasets/missing")

    assert response.status_code == 404


def test_get_dataset_rejects_invalid_dataset_id(tmp_path, monkeypatch):
    client = create_client(tmp_path, monkeypatch)

    response = client.get("/datasets/not.valid")

    assert response.status_code == 422
