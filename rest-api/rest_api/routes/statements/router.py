
from datetime import date
from decimal import Decimal
from typing import Any

from fastapi import APIRouter, HTTPException
from googleapiclient.errors import HttpError

from rest_api.services.readers.pdf_reader import read_pdf
from rest_api.services.statements.statement_service import (
    StatementService,
)

router = APIRouter(prefix="/statements", tags=["Statements"])

statement_service = StatementService()


def serialise_transaction(
    transaction: dict[str, Any],
) -> dict[str, Any]:
    """Convert transaction values into JSON-compatible values."""

    return {
        key: (
            value.isoformat()
            if isinstance(value, date)
            else str(value)
            if isinstance(value, Decimal)
            else value
        )
        for key, value in transaction.items()
    }

@router.get("/latest")
def get_latest_statements():
    try:
        return statement_service.get_latest_statements()

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

@router.get("/{statement_id}")
def preview_statement(statement_id: str):
    try:
        result = statement_service.get_statement(statement_id)

        return {
            "summary": {
                "file_id": statement_id,
                "filename": result["filename"],
                **result["summary"],
            },
            "transactions": result["transactions"],
        }

    except ValueError as exc:
        if str(exc).startswith("Statement not found:"):
            raise HTTPException(
                status_code=404,
                detail=str(exc),
            ) from exc

        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    except HttpError as exc:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve statement from Google Drive",
        ) from exc

@router.get("/{statement_id}/inspect")
def inspect_statement(statement_id: str):
    try:
        result = statement_service.get_statement(
            statement_id,
            include_content=True,
        )

        if not result["filename"].lower().endswith(".pdf"):
            raise HTTPException(
                status_code=415,
                detail="Only PDF statements can be inspected",
            )

        pages = read_pdf(result["content"])

        return {
            "filename": result["filename"],
            "total_pages": len(pages),
            "pages": pages,
        }

    except HTTPException:
        raise

    except ValueError as exc:
        if str(exc).startswith("Statement not found:"):
            raise HTTPException(
                status_code=404,
                detail=str(exc),
            ) from exc

        raise HTTPException(
            status_code=422,
            detail=str(exc),
        ) from exc

    except HttpError as exc:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve statement from Google Drive",
        ) from exc
        
