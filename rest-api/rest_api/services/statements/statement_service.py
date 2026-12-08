
import re
from datetime import date
from typing import Any

from rest_api.config import GOOGLE_DRIVE_FOLDER_ID
from rest_api.integrations.google_drive import GoogleDriveService
from rest_api.services.readers.csv_reader import read_csv
from rest_api.services.readers.pdf_reader import read_pdf
from rest_api.services.statements.parsers.generic import GenericStatementParser
from rest_api.services.statements.parsers.natwest import NatWestParser


class StatementService:

    def __init__(self) -> None:
        self.pdf_parsers = [
            NatWestParser(),
        ]

        self.csv_parser = GenericStatementParser()
        self.drive = GoogleDriveService()

    def parse(
        self,
        content: bytes,
        mime_type: str,
    ) -> dict[str, Any]:

        if mime_type == "text/csv":
            rows = read_csv(content)
            return self.csv_parser.parse(rows)

        if mime_type == "application/pdf":
            pages = read_pdf(content)

            for parser in self.pdf_parsers:
                if parser.can_parse(pages):
                    return parser.parse(pages)

            raise ValueError(
                "No suitable PDF statement parser found"
            )

        raise ValueError(
            f"Unsupported statement format: {mime_type}"
        )
        

    def get_latest_statements(self) -> list[dict]:
        if not GOOGLE_DRIVE_FOLDER_ID:
            raise ValueError("Google Drive statements folder is not configured")

        accounts = []

        bank_folders = self.drive.list_folders(GOOGLE_DRIVE_FOLDER_ID)
        
        print('bank folders: ', bank_folders)

        for bank_folder in bank_folders:
            account_folders = self.drive.list_folders(bank_folder.id)
            
            print('account folders: ', account_folders)
            
            for account_folder in account_folders:
                pdf_files = [
                    file
                    for file in self.drive.list_files_in_folder(account_folder.id)
                    if file.mime_type == "application/pdf"
                ]
                

                latest_file = self._get_latest_file(pdf_files)

                latest_statement = None

                if latest_file is not None:
                    downloaded = self.drive.download_file(latest_file.id, account_folder.id)
                    
                    result = self.parse(
                        content=downloaded.content,
                        mime_type=downloaded.file.mime_type,
                    )
                    
                    latest_statement = {
                        "file_id": latest_file.id,
                        "filename": latest_file.name,
                        **result["summary"],
                    }

                accounts.append({
                    "id": account_folder.id,
                    "name": account_folder.name,
                    "bank": bank_folder.name,
                    "latest_statement": latest_statement,
                })

        return accounts

    def get_statement(self, statement_id: str, include_content: bool = False) -> dict[str, Any]:
        if not GOOGLE_DRIVE_FOLDER_ID:
            raise ValueError("Google Drive statements folder is not configured")

        bank_folders = self.drive.list_folders(GOOGLE_DRIVE_FOLDER_ID)

        for bank_folder in bank_folders:
            account_folders = self.drive.list_folders(bank_folder.id)

            for account_folder in account_folders:
                files = self.drive.list_files_in_folder(account_folder.id)

                statement_file = next(
                    (file for file in files if file.id == statement_id),
                    None,
                )

                if statement_file is None:
                    continue

                downloaded = self.drive.download_file(
                    statement_file.id,
                    account_folder.id,
                )

                result = self.parse(
                    content=downloaded.content,
                    mime_type=downloaded.file.mime_type,
                )
                
                if include_content:
                    result["content"] = downloaded.content

                return {
                    "id": statement_file.id,
                    "filename": statement_file.name,
                    "bank": bank_folder.name,
                    "account": account_folder.name,
                    **result,
                }

        raise ValueError(f"Statement not found: {statement_id}")

    @staticmethod
    def _get_latest_file(files: list) -> Any | None:
        dated_files = []

        pattern = re.compile(
            r"^Statement--\d{6}-\d{8}--"
            r"\d{1,2}-\d{1,2}-\d{4}-"
            r"(\d{1,2})-(\d{1,2})-(\d{4})\.pdf$",
            re.IGNORECASE,
        )

        for file in files:
            match = pattern.match(file.name)

            if not match:
                continue

            day, month, year = map(int, match.groups())

            try:
                statement_date = date(year, month, day)
            except ValueError:
                continue

            dated_files.append((statement_date, file))

        if not dated_files:
            return None

        return max(dated_files, key=lambda item: item[0])[1]