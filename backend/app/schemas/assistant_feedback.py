from typing import Literal

from pydantic import BaseModel, ConfigDict, StrictBool


class AssistantFeedbackRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    language: Literal["en", "si", "ta"]
    helpful: StrictBool


class AssistantFeedbackReceipt(BaseModel):
    model_config = ConfigDict(extra="forbid")

    accepted: Literal[True]
