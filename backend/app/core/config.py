"""Application settings loaded from environment variables via pydantic-settings."""

from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed configuration for the FastAPI backend."""

    app_name: str = "Interiors And Furniture AI Backend"
    environment: str = "development"
    debug: bool = False

    frontend_origin: str = "http://localhost:3000"
    database_url: str = "sqlite:///./data/app.db"

    jwt_secret: str = "CHANGE_ME_TO_A_LONG_RANDOM_SECRET"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 1440

    rate_limit_requests_per_minute: int = 120

    llm_provider: str = "groq"
    llm_model: str = "openai/gpt-oss-120b"
    llm_api_key: str = ""
    groq_api_key: str = ""
    chroma_persist_dir: str = "./data/chroma"
    telegram_bot_token: str = ""
    telegram_owner_id: str = ""
    google_service_account_json: str = ""
    google_sheet_id: str = ""
    gmail_client_id: str = ""
    gmail_client_secret: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance."""
    return Settings()
