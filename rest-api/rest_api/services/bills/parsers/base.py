
from abc import ABC, abstractmethod
from typing import Any


class BaseStatementParser(ABC):
    """Interface for bank-specific statement parsers."""

    @abstractmethod
    def can_parse(self, content: Any) -> bool:
        """Determine whether this parser supports the statement."""
        ...

    @abstractmethod
    def parse(self, content: Any) -> list[dict]:
        """Extract normalised transactions from the statement."""
        ...
