from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

LessonId = Literal[
    "fake-job",
    "bank-impersonation",
    "delivery-fee",
    "investment-promise",
    "prize-fee",
    "phishing-link",
]


class AcademyProgressResponse(BaseModel):
    model_config = ConfigDict(extra="forbid")

    completed_lessons: list[LessonId] = Field(max_length=6)


class AcademyProgressSaveRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    lesson_id: LessonId
    consent: Literal[True]
