
import io
from typing import Any

import pdfplumber


def read_pdf(content: bytes) -> list[dict[str, Any]]:
    """Extract text and tables from every page of a PDF."""

    if not content:
        raise ValueError("PDF file is empty")

    if not content.startswith(b"%PDF-"):
        raise ValueError("File does not appear to be a valid PDF")

    pages = []

    try:
        with pdfplumber.open(io.BytesIO(content)) as pdf:
            for page_number, page in enumerate(pdf.pages, start=1):
                pages.append({
                    "page_number": page_number,
                    "text": page.extract_text() or "",
                    "tables": page.extract_tables() or [],
                })

    except Exception as exc:
        raise ValueError("Unable to read PDF statement") from exc

    return pages
