
import re
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from typing import Any


class TransactionParseError(ValueError):
    """Raised when a statement transaction cannot be parsed."""


def parse_date(value: str) -> date:
    """Convert common bank date formats into a Python date."""

    value = value.strip()

    formats = (
        "%d/%m/%Y",
        "%d-%m-%Y",
        "%Y-%m-%d",
        "%d %b %Y",
        "%d %B %Y",
        "%d/%m/%y",
        "%d-%m-%y",
    )

    for fmt in formats:
        try:
            return datetime.strptime(value, fmt).date()
        except ValueError:
            continue

    raise TransactionParseError(
        f"Unsupported transaction date: {value}"
    )


def parse_amount(value: str) -> Decimal:
    """Convert common monetary representations into Decimal."""

    value = value.strip()

    if not value:
        raise TransactionParseError("Transaction amount is empty")

    # Handle accounting-style negative amounts: (45.20)
    negative = value.startswith("(") and value.endswith(")")

    if negative:
        value = value[1:-1]

    # Remove currency symbols, spaces and thousands separators.
    value = re.sub(r"[£$€\s]", "", value)
    value = value.replace(",", "")

    # Handle trailing minus signs, e.g. 45.20-
    if value.endswith("-"):
        value = "-" + value[:-1]

    try:
        amount = Decimal(value)
    except InvalidOperation as exc:
        raise TransactionParseError(
            f"Invalid transaction amount: {value}"
        ) from exc

    return -abs(amount) if negative else amount


def normalise_header(value: str) -> str:
    """Normalise a CSV or extracted table column heading."""

    return re.sub(
        r"[^a-z0-9]",
        "",
        value.lower().strip(),
    )


def find_column(
    headers: list[str],
    candidates: tuple[str, ...],
) -> str | None:
    """Find a column using a list of recognised heading names."""

    normalised = {
        normalise_header(header): header
        for header in headers
    }

    for candidate in candidates:
        match = normalised.get(normalise_header(candidate))

        if match:
            return match

    return None


DATE_COLUMNS = (
    "date",
    "transaction date",
    "trans date",
    "posted date",
)

DESCRIPTION_COLUMNS = (
    "description",
    "details",
    "transaction",
    "narrative",
    "reference",
)

AMOUNT_COLUMNS = (
    "amount",
    "transaction amount",
    "value",
)

DEBIT_COLUMNS = (
    "debit",
    "money out",
    "withdrawal",
    "paid out",
)

CREDIT_COLUMNS = (
    "credit",
    "money in",
    "deposit",
    "paid in",
)

BALANCE_COLUMNS = (
    "balance",
    "running balance",
    "account balance",
)


def parse_transaction(
    row: dict[str, Any],
    currency: str = "GBP",
) -> dict[str, Any]:
    """
    Convert one bank statement row into a standard transaction.

    Supports either:
    - A single signed amount column.
    - Separate debit and credit columns.
    """

    headers = list(row.keys())

    date_column = find_column(headers, DATE_COLUMNS)
    description_column = find_column(headers, DESCRIPTION_COLUMNS)

    if not date_column:
        raise TransactionParseError("No transaction date column found")

    if not description_column:
        raise TransactionParseError("No description column found")

    transaction_date = parse_date(str(row[date_column]))
    description = str(row[description_column]).strip()

    if not description:
        raise TransactionParseError("Transaction description is empty")

    amount_column = find_column(headers, AMOUNT_COLUMNS)
    debit_column = find_column(headers, DEBIT_COLUMNS)
    credit_column = find_column(headers, CREDIT_COLUMNS)

    if amount_column:
        amount = parse_amount(str(row[amount_column]))

    elif debit_column or credit_column:
        debit = (
            parse_amount(str(row[debit_column]))
            if debit_column and str(row[debit_column]).strip()
            else Decimal("0")
        )

        credit = (
            parse_amount(str(row[credit_column]))
            if credit_column and str(row[credit_column]).strip()
            else Decimal("0")
        )

        amount = credit - debit

    else:
        raise TransactionParseError("No amount column found")

    balance_column = find_column(headers, BALANCE_COLUMNS)

    balance = None

    if balance_column and str(row[balance_column]).strip():
        balance = parse_amount(str(row[balance_column]))

    return {
        "date": transaction_date,
        "description": description,
        "amount": amount,
        "currency": currency,
        "balance": balance,
    }


def parse_transactions(
    rows: list[dict[str, Any]],
    currency: str = "GBP",
) -> list[dict[str, Any]]:
    """Parse multiple statement rows into standard transactions."""

    transactions = []

    for row_number, row in enumerate(rows, start=1):
        try:
            transactions.append(
                parse_transaction(row, currency)
            )
        except TransactionParseError as exc:
            raise TransactionParseError(
                f"Unable to parse row {row_number}: {exc}"
            ) from exc

    return transactions
