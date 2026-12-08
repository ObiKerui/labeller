
from typing import Any

from rest_api.services.statements.parsers.base import BaseStatementParser
from rest_api.services.statements.transaction_parser import parse_transactions


class GenericStatementParser(BaseStatementParser):

    def can_parse(self, content: Any) -> bool:
        return isinstance(content, list) and bool(content)

    def parse(self, content: Any) -> list[dict]:
        return parse_transactions(content)
