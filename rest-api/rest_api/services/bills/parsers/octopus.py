
from typing import Any

from rest_api.services.statements.parsers.base import BaseStatementParser


class OctopusParser(BaseStatementParser):
    SUMMARY_FIELDS = {
        "Statement Date": "statement_date",
        "Period Covered": "period_covered",
        "Previous Balance": "previous_balance",
        "Paid In": "paid_in",
        "Withdrawn": "withdrawn",
        "New Balance": "new_balance",
    }

    def can_parse(self, content: Any) -> bool:
        if not isinstance(content, list) or not content:
            return False

        text = " ".join(page.get("text", "") for page in content).lower()
        return ("welcome to your natwest statement") in text or ("national westminster bank plc") in text

    def parse(self, content: list[dict[str, Any]]) -> dict[str, Any]:
        if not content:
            raise ValueError("Statement contains no pages")

        first_page_tables = content[0].get("tables", [])

        if len(first_page_tables) < 2:
            raise ValueError("Statement summary or transaction table not found")

        summary_table = first_page_tables[0]
        transaction_table = first_page_tables[1]

        summary = self._parse_summary(summary_table)

        return {
            "summary": summary,
            "transactions": transaction_table,
        }

    def _parse_summary(self, table: list[list[Any]]) -> dict[str, str | None]:
        summary = {}

        for row in table:
            if not row or len(row) < 2:
                continue

            label = row[0]
            value = row[1]

            if label in self.SUMMARY_FIELDS:
                summary[self.SUMMARY_FIELDS[label]] = value

        missing_fields = set(self.SUMMARY_FIELDS.values()) - summary.keys()

        if missing_fields:
            raise ValueError(
                f"Statement summary is missing fields: {', '.join(sorted(missing_fields))}"
            )

        return summary
