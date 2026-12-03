"""Pydantic models used to validate the ScamShield analysis API."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator


class AnalyzeRequest(BaseModel):
    """The content type and text supplied by the detector page."""

    content_type: Literal["message", "url", "job"] = Field(
        description="Kind of content: suspicious message, website URL, or job offer."
    )
    content: str = Field(
        min_length=1,
        max_length=5000,
        description="Text to inspect. Never include passwords, OTPs, PINs, or bank credentials.",
    )

    @field_validator("content", mode="before")
    @classmethod
    def reject_blank_content(cls, value: object) -> object:
        """Reject whitespace-only submissions as empty input."""
        if isinstance(value, str) and not value.strip():
            raise ValueError("Content must not be empty or whitespace only.")
        return value

    @field_validator("content")
    @classmethod
    def trim_content(cls, value: str) -> str:
        """Remove surrounding whitespace before sending text to the rules."""
        return value.strip()


class DetectedIndicator(BaseModel):
    """A rule that matched and its contribution to the total score."""

    name: str
    explanation: str
    points: int = Field(ge=0, le=100)


class AnalyzeResponse(BaseModel):
    """Structured result returned by the preliminary rule-based assessment."""

    risk_score: int = Field(ge=0, le=100)
    risk_level: Literal["Low Risk", "Medium Risk", "High Risk"]
    detected_indicators: list[DetectedIndicator]
    explanation: str
    recommendations: list[str]
