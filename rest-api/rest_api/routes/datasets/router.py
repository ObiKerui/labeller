import json
from pathlib import Path as FilePath
from typing import Annotated, Any
from uuid import uuid4

from fastapi import APIRouter, Body, HTTPException, Path
from pydantic import BaseModel

from rest_api.config import DATASETS_DIRECTORY

router = APIRouter(prefix="/datasets", tags=["datasets"])

DATASET_DIRECTORY = DATASETS_DIRECTORY


class DatasetSummary(BaseModel):
    id: str
    name: str
    description: str
    image_count: int

def save_dataset(dataset_path: FilePath, dataset: dict[str, Any]) -> None:
    temporary_path = dataset_path.with_name(
        f".{dataset_path.name}.{uuid4().hex}.tmp"
    )

    try:
        with temporary_path.open("w", encoding="utf-8") as file:
            json.dump(dataset, file, indent=2)

        temporary_path.replace(dataset_path)

    finally:
        temporary_path.unlink(missing_ok=True)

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


@router.post("", status_code=201)
def create_dataset(
    dataset: Annotated[dict[str, Any], Body()],
) -> dict[str, Any]:
    dataset_id = str(uuid4())
    new_dataset = {**dataset, "id": dataset_id}

    dataset_path = DATASET_DIRECTORY / f"{dataset_id}.json"

    try:
        with dataset_path.open("x", encoding="utf-8") as file:
            json.dump(new_dataset, file, indent=2)

    except OSError as error:
        raise HTTPException(
            status_code=500,
            detail="Failed to create dataset",
        ) from error

    return new_dataset

@router.put("/{dataset_id}")
def update_dataset(
    dataset_id: Annotated[str, Path(pattern=r"^[A-Za-z0-9_-]+$")],
    dataset: Annotated[dict[str, Any], Body()],
) -> dict[str, Any]:
    dataset_path = DATASET_DIRECTORY / f"{dataset_id}.json"

    if not dataset_path.is_file():
        raise HTTPException(status_code=404, detail="Dataset not found")

    updated_dataset = {**dataset, "id": dataset_id}

    try:
        with dataset_path.open("w", encoding="utf-8") as file:
            json.dump(updated_dataset, file, indent=2)

    except OSError as error:
        raise HTTPException(
            status_code=500,
            detail="Failed to save dataset",
        ) from error

    return updated_dataset