
from urllib.parse import quote

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from googleapiclient.errors import HttpError

from rest_api.integrations.google_drive import GoogleDriveService

router = APIRouter(prefix="/drive", tags=["Google Drive"])


def get_drive_service() -> GoogleDriveService:
    return GoogleDriveService()


@router.get("/files")
def list_drive_files():
    try:
        drive = get_drive_service()
        files = drive.list_files()

        return [
            {
                "id": file.id,
                "name": file.name,
                "mime_type": file.mime_type,
                "size": file.size,
                "modified_time": file.modified_time,
            }
            for file in files
        ]

    except HttpError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve files from Google Drive",
        )


@router.get("/files/{file_id}/download")
def download_drive_file(file_id: str):
    try:
        drive = get_drive_service()
        downloaded = drive.download_file(file_id)

        filename = quote(downloaded.file.name, safe="")

        return Response(
            content=downloaded.content,
            media_type=downloaded.file.mime_type,
            headers={
                "Content-Disposition": (
                    f"attachment; filename*=UTF-8''{filename}"
                )
            },
        )

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    except HttpError:
        raise HTTPException(
            status_code=502,
            detail="Unable to download file from Google Drive",
        )
