
import csv
import io


def read_csv(content: bytes) -> list[dict[str, str]]:
    """
    Read a CSV statement and return its rows as dictionaries.

    Column headings are used as dictionary keys.
    """
    if not content:
        raise ValueError("CSV file is empty")

    text = None

    for encoding in ("utf-8-sig", "cp1252"):
        try:
            text = content.decode(encoding)
            break
        except UnicodeDecodeError:
            continue

    if text is None:
        raise ValueError("Unable to decode CSV file")

    if not text.strip():
        raise ValueError("CSV file contains no data")

    try:
        sample = text[:8192]

        try:
            dialect = csv.Sniffer().sniff(
                sample,
                delimiters=",;\t|",
            )
        except csv.Error:
            dialect = csv.excel

        reader = csv.DictReader(
            io.StringIO(text),
            dialect=dialect,
        )

        if not reader.fieldnames:
            raise ValueError("CSV file has no column headings")

        headers = [
            header.strip() if header else ""
            for header in reader.fieldnames
        ]

        if not all(headers):
            raise ValueError("CSV contains an empty column heading")

        if len(headers) != len(set(headers)):
            raise ValueError("CSV contains duplicate column headings")

        rows = []

        for row in reader:
            if not any(value and value.strip() for value in row.values() if value):
                continue

            if None in row:
                raise ValueError(
                    "CSV row contains more values than its headings"
                )

            rows.append({
                header: (row.get(original_header) or "").strip()
                for header, original_header in zip(
                    headers,
                    reader.fieldnames,
                )
            })

        return rows

    except csv.Error as exc:
        raise ValueError("Unable to parse CSV statement") from exc
