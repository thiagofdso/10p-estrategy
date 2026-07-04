from typing import TypedDict, List, Annotated
from langchain_core.messages import AnyMessage
import operator

def add_messages(left: list, right: list):
    """Reducer for messages"""
    if not isinstance(left, list):
        left = [left]
    if not isinstance(right, list):
        right = [right]
    return left + right

class PipelineState(TypedDict):
    messages: Annotated[list[AnyMessage], add_messages]
    file_content: str | None
    diagnostic_summary: str | None
    user_action: str | None # e.g., "chat", "extract", "confirm"
    errors: list[str]
