
import io
from dataclasses import dataclass
from typing import Any

from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload

from rest_api.config import (
    GOOGLE_SERVICE_ACCOUNT_FILE,
)
from rest_api.config import (
    NATWEST_GOOGLE_DRIVE_FOLDER_ID as GOOGLE_DRIVE_FOLDER_ID,
)

GOOGLE_DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.readonly"

SUPPORTED_MIME_TYPES = {
    "application/pdf",
    "text/csv",
}

MAX_FILE_SIZE = 25 * 1024 * 1024  # 25 MB


@dataclass
class DriveFile:
    id: str
    name: str
    mime_type: str
    size: int | None = None
    modified_time: str | None = None


@dataclass
class DownloadedFile:
    file: DriveFile
    content: bytes


class GoogleDriveService:
    def __init__(self) -> None:
        print(f"GOOGLE_SERVICE_ACCOUNT_FILE: {GOOGLE_SERVICE_ACCOUNT_FILE}")
        if not GOOGLE_SERVICE_ACCOUNT_FILE:
            raise RuntimeError(
                "GOOGLE_SERVICE_ACCOUNT_FILE is not configured"
            )

        if not GOOGLE_DRIVE_FOLDER_ID:
            raise RuntimeError(
                "GOOGLE_DRIVE_FOLDER_ID is not configured"
            )

        credentials = (
            service_account.Credentials.from_service_account_file(
                GOOGLE_SERVICE_ACCOUNT_FILE,
                scopes=[GOOGLE_DRIVE_SCOPE],
            )
        )

        self.folder_id = GOOGLE_DRIVE_FOLDER_ID

        self.client = build(
            "drive",
            "v3",
            credentials=credentials,
            cache_discovery=False,
        )

    def list_files(self) -> list[DriveFile]:
        query = (
            f"'{self.folder_id}' in parents "
            "and trashed = false "
            "and ("
            "mimeType = 'application/pdf' "
            "or mimeType = 'text/csv'"
            ")"
        )

        files: list[DriveFile] = []
        page_token = None

        while True:
            response = (
                self.client.files()
                .list(
                    q=query,
                    pageSize=1000,
                    pageToken=page_token,
                    orderBy="modifiedTime desc",
                    fields=(
                        "nextPageToken,"
                        "files(id,name,mimeType,size,modifiedTime)"
                    ),
                )
                .execute()
            )

            files.extend(
                self._to_drive_file(item)
                for item in response.get("files", [])
            )

            page_token = response.get("nextPageToken")

            if not page_token:
                break

        return files
    
    def list_files_in_folder(self, folder_id: str) -> list[DriveFile]:
        """List supported files directly inside the specified folder."""

        query = (
            f"'{folder_id}' in parents "
            "and trashed = false "
            "and ("
            "mimeType = 'application/pdf' "
            "or mimeType = 'text/csv'"
            ")"
        )

        files: list[DriveFile] = []
        page_token = None

        while True:
            response = (
                self.client.files()
                .list(
                    q=query,
                    pageSize=1000,
                    pageToken=page_token,
                    orderBy="name",
                    fields=(
                        "nextPageToken,"
                        "files(id,name,mimeType,size,modifiedTime)"
                    ),
                    supportsAllDrives=True,
                    includeItemsFromAllDrives=True,
                )
                .execute()
            )

            files.extend(
                self._to_drive_file(item)
                for item in response.get("files", [])
            )

            page_token = response.get("nextPageToken")

            if not page_token:
                break

        return files    
    
    def list_folders(self, parent_id: str) -> list[DriveFile]:
        """List all folders directly inside the specified Google Drive folder."""

        folders = []
        page_token = None

        while True:
            response = (
                self.client.files()
                .list(
                    q=(
                        f"'{parent_id}' in parents "
                        "and mimeType = 'application/vnd.google-apps.folder' "
                        "and trashed = false"
                    ),
                    fields="nextPageToken, files(id, name, mimeType)",
                    pageSize=1000,
                    pageToken=page_token,
                    supportsAllDrives=True,
                    includeItemsFromAllDrives=True,
                )
                .execute()
            )
            
            for file in response.get("files", []):
                folders.append(
                    DriveFile(
                        id=file["id"],
                        name=file["name"],
                        mime_type=file["mimeType"],
                    )
                )

            page_token = response.get("nextPageToken")

            if not page_token:
                break

        return folders    
        response = (
            self.client.files()
            .list(
                q=f"'{parent_id}' in parents and trashed = false",
                fields="files(id,name,mimeType,parents)",
                pageSize=1000,
                supportsAllDrives=True,
                includeItemsFromAllDrives=True,
            )
            .execute()
        )

        print("Parent folder:", parent_id)
        print("Drive contents:", response)

        return [
            self._to_drive_file(item)
            for item in response.get("files", [])
            if item.get("mimeType") == "application/vnd.google-apps.folder"
        ]

    def download_file(
        self,
        file_id: str,
        parent_folder_id: str | None = None,
    ) -> DownloadedFile:
        metadata = (
            self.client.files()
            .get(
                fileId=file_id,
                fields="id,name,mimeType,size,modifiedTime,parents",
            )
            .execute()
        )

        # Only allow files directly inside the expected folder.
        expected_parent_id = parent_folder_id or self.folder_id

        if expected_parent_id not in metadata.get("parents", []):
            raise ValueError(
                "File does not belong to the expected Drive folder"
            )

        mime_type = metadata.get("mimeType")

        if mime_type not in SUPPORTED_MIME_TYPES:
            raise ValueError(
                f"Unsupported file type: {mime_type}"
            )

        size = metadata.get("size")

        if size is not None and int(size) > MAX_FILE_SIZE:
            raise ValueError(
                f"File exceeds the maximum size of "
                f"{MAX_FILE_SIZE // (1024 * 1024)} MB"
            )

        request = self.client.files().get_media(fileId=file_id)

        buffer = io.BytesIO()
        downloader = MediaIoBaseDownload(buffer, request)

        done = False

        while not done:
            _, done = downloader.next_chunk()

            if buffer.tell() > MAX_FILE_SIZE:
                raise ValueError(
                    "Downloaded file exceeds the maximum allowed size"
                )

        return DownloadedFile(
            file=self._to_drive_file(metadata),
            content=buffer.getvalue(),
        )
    
    @staticmethod
    def _to_drive_file(item: dict[str, Any]) -> DriveFile:
        size = item.get("size")

        return DriveFile(
            id=item["id"],
            name=item["name"],
            mime_type=item["mimeType"],
            size=int(size) if size is not None else None,
            modified_time=item.get("modifiedTime"),
        )
