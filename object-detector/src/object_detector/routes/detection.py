from typing import Annotated

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel

router = APIRouter(tags=["detection"])


class Detection(BaseModel):
    label: str
    score: float
    box: tuple[float, float, float, float]


class DetectionResponse(BaseModel):
    detections: list[Detection]


@router.post("/detect", response_model=DetectionResponse)
def detect(
    request: Request,
    image: Annotated[UploadFile, File()],
    labels: Annotated[list[str], Form(min_length=1)],
    threshold: Annotated[float, Form(ge=0, le=1, allow_inf_nan=False)] = 0.1,
):
    if any(not label.strip() for label in labels):
        raise HTTPException(status_code=422, detail="Labels must not be empty")

    try:
        with Image.open(image.file) as source:
            source.load()
            decoded_image = source.copy()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise HTTPException(status_code=400, detail="Invalid image") from exc

    with decoded_image:
        detections = request.app.state.detector.detect(decoded_image, labels, threshold)

    return {"detections": detections}