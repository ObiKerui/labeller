from io import BytesIO
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Path, Query, Response
from fastapi.responses import FileResponse
from PIL import Image

from rest_api.config import IMAGE_DIRECTORY

router = APIRouter(prefix="/images", tags=["images"])

THUMBNAIL_MAX_SIZE = (320, 320)


@router.get("/{filename}")
def get_image(
    filename: Annotated[str, Path(pattern=r"^ships_panned_\d{2}\.png$")],
    size: Literal["thumbnail", "full"] = Query(default="thumbnail"),
):
    image_path = IMAGE_DIRECTORY / filename
    if not image_path.is_file():
        raise HTTPException(status_code=404, detail="Image not found")

    if size == "full":
        return FileResponse(image_path, media_type="image/png")

    with Image.open(image_path) as image:
        image.thumbnail(THUMBNAIL_MAX_SIZE, Image.Resampling.LANCZOS)
        thumbnail = BytesIO()
        image.save(thumbnail, format="PNG")

    return Response(content=thumbnail.getvalue(), media_type="image/png")
