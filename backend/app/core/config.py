import json
from typing import Annotated, Literal

from pydantic import AliasChoices, Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    # Documented as SCAMSHIELD_ENV; SCAMSHIELD_ENVIRONMENT (the prefix default) also works.
    environment: Literal["development", "test", "production"] = Field(
        default="development",
        validation_alias=AliasChoices("SCAMSHIELD_ENV", "SCAMSHIELD_ENVIRONMENT", "environment"),
    )
    # Accepts a JSON list (["https://a", "https://b"]), a comma-separated list, or one URL.
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:3000"]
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
    supabase_url: str | None = Field(default=None, validation_alias="SUPABASE_URL")
    supabase_service_role_key: str | None = Field(
        default=None,
        validation_alias="SUPABASE_SERVICE_ROLE_KEY",
    )
    supabase_publishable_key: str | None = Field(
        default=None,
        validation_alias="SUPABASE_PUBLISHABLE_KEY",
    )
    auth_verification_timeout_seconds: float = Field(
        default=5.0,
        ge=1.0,
        le=15.0,
        validation_alias="AUTH_VERIFICATION_TIMEOUT_SECONDS",
    )
    report_requests_per_minute: int = Field(
        default=3,
        ge=1,
        le=30,
        validation_alias="REPORT_REQUESTS_PER_MINUTE",
    )
    radar_intake_enabled: bool = Field(
        default=False,
        validation_alias="SCAMSHIELD_RADAR_INTAKE_ENABLED",
    )
    retention_job_token: SecretStr | None = Field(
        default=None,
        validation_alias="SCAMSHIELD_RETENTION_JOB_TOKEN",
    )
    report_storage_timeout_seconds: float = Field(
        default=5.0,
        ge=1.0,
        le=15.0,
        validation_alias="REPORT_STORAGE_TIMEOUT_SECONDS",
    )
    shared_rate_limit_timeout_seconds: float = Field(
        default=3.0,
        ge=1.0,
        le=10.0,
        validation_alias="SHARED_RATE_LIMIT_TIMEOUT_SECONDS",
    )
    academy_progress_timeout_seconds: float = Field(
        default=5.0,
        ge=1.0,
        le=15.0,
        validation_alias="ACADEMY_PROGRESS_TIMEOUT_SECONDS",
    )
    academy_progress_requests_per_minute: int = Field(
        default=30,
        ge=1,
        le=120,
        validation_alias="ACADEMY_PROGRESS_REQUESTS_PER_MINUTE",
    )
    assistant_requests_per_minute: int = Field(
        default=10,
        ge=1,
        le=60,
        validation_alias="ASSISTANT_REQUESTS_PER_MINUTE",
    )
    assistant_search_timeout_seconds: float = Field(
        default=5.0,
        ge=1.0,
        le=15.0,
        validation_alias="ASSISTANT_SEARCH_TIMEOUT_SECONDS",
    )
    assistant_enabled: bool = Field(default=False, validation_alias="SCAMSHIELD_ASSISTANT_ENABLED")
    ocr_enabled: bool = Field(default=False, validation_alias="SCAMSHIELD_OCR_ENABLED")
    tesseract_cmd: str | None = Field(default=None, validation_alias="TESSERACT_CMD")
    ocr_timeout_seconds: float = Field(
        default=8.0,
        ge=1.0,
        le=20.0,
        validation_alias="OCR_TIMEOUT_SECONDS",
    )
    ocr_requests_per_minute: int = Field(
        default=3,
        ge=1,
        le=20,
        validation_alias="OCR_REQUESTS_PER_MINUTE",
    )
    ocr_concurrency: int = Field(default=2, ge=1, le=8, validation_alias="OCR_CONCURRENCY")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _parse_cors_origins(cls, value: object) -> object:
        if isinstance(value, str):
            text = value.strip()
            if text.startswith("["):
                try:
                    value = json.loads(text)
                except json.JSONDecodeError as error:
                    raise ValueError(
                        'SCAMSHIELD_CORS_ORIGINS must be a JSON list like ["https://example.com"] '
                        "or comma-separated URLs"
                    ) from error
            else:
                value = text.split(",")
        if isinstance(value, list):
            # Browsers send the Origin header without a trailing slash.
            return [
                origin.strip().strip("\"'").rstrip("/")
                for origin in value
                if isinstance(origin, str) and origin.strip().strip("\"'")
            ]
        return value

    @property
    def radar_intake_ready(self) -> bool:
        token = self.retention_job_token.get_secret_value() if self.retention_job_token else ""
        return bool(
            self.radar_intake_enabled
            and self.supabase_url
            and self.supabase_service_role_key
            and len(token) >= 32
        )

    model_config = SettingsConfigDict(
        env_prefix="SCAMSHIELD_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )
