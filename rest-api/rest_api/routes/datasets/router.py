import json
from pathlib import Path as FilePath
from typing import Annotated, Any

from fastapi import APIRouter, HTTPException, Path
from pydantic import BaseModel

from rest_api.config import DATASETS_DIRECTORY

router = APIRouter(prefix="/datasets", tags=["datasets"])

DATASET_DIRECTORY = DATASETS_DIRECTORY


class DatasetSummary(BaseModel):
    id: str
    name: str
    description: str
    image_count: int


def load_dataset(dataset_path: FilePath) -> dict[str, Any]:
    with dataset_path.open(encoding="utf-8") as dataset_file:
        return json.load(dataset_file)


@router.get("", response_model=list[DatasetSummary])
def list_datasets():
    datasets = []
    for dataset_path in sorted(DATASET_DIRECTORY.glob("*.json")):
        dataset = load_dataset(dataset_path)
        datasets.append(
            DatasetSummary(
                id=dataset_path.stem,
                name=dataset["info"]["name"],
                description=dataset["info"]["description"],
                image_count=len(dataset["images"]),
            )
        )
    return datasets


@router.get("/{dataset_id}")
def get_dataset(
    dataset_id: Annotated[str, Path(pattern=r"^[A-Za-z0-9_-]+$")],
) -> dict[str, Any]:
    dataset_path = DATASET_DIRECTORY / f"{dataset_id}.json"
    if not dataset_path.is_file():
        raise HTTPException(status_code=404, detail="Dataset not found")

    return load_dataset(dataset_path)
