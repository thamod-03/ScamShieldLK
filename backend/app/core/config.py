from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    environment: Literal["development", "test", "production"] = "development"
    cors_origins: list[str] = ["http://localhost:3000"]
    groq_api_key: str | None = Field(default=None, validation_alias="GROQ_API_KEY")
    groq_model: str = Field(default="openai/gpt-oss-120b", validation_alias="GROQ_MODEL")
    llm_enabled: bool = Field(default=False, validation_alias="SCAMSHIELD_LLM_ENABLED")
    groq_timeout_seconds: float = Field(
        default=8.0,
        ge=1.0,
        le=20.0,
        validation_alias="GROQ_TIMEOUT_SECONDS",
    )
    groq_requests_per_minute: int = Field(
        default=5,
        ge=1,
        le=60,
        validation_alias="GROQ_REQUESTS_PER_MINUTE",
    )

    model_config = SettingsConfigDict(
        env_prefix="SCAMSHIELD_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )
