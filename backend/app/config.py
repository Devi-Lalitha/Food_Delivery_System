"""Application configuration loaded from backend/.env."""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Central settings object read from environment variables."""

    database_url: str = f"sqlite:///{(BASE_DIR / 'foodie_express.db').as_posix()}"
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 1440

    frontend_origin: str = "http://localhost:3000"
    allowed_origins: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
        "http://localhost:3002",
        "http://127.0.0.1:3002",
        "http://localhost:3003",
        "http://127.0.0.1:3003",
        "http://localhost:3004",
        "http://127.0.0.1:3004",
        "http://localhost:3005",
        "http://127.0.0.1:3005",
    ]
    cookie_name: str = "foodie_access_token"
    cookie_secure: bool = False
    cookie_samesite: str = "lax"

    admin_email: str | None = None
    admin_password: str | None = None
    admin_full_name: str = "Foodie Express Admin"

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()

if len(settings.jwt_secret_key.strip()) < 16 or "replace_with" in settings.jwt_secret_key:
    raise RuntimeError(
        "JWT_SECRET_KEY in backend/.env must be set to a strong random secret (at least 16 characters)."
    )
