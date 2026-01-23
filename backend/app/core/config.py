import os


class Settings:
    def __init__(self) -> None:
        self.app_name = os.getenv("APP_NAME", "IDAL")
        self.api_prefix = os.getenv("API_PREFIX", "/api")
        self.database_url = os.getenv("DATABASE_URL", "sqlite:///./idal.db")
        self.secret_key = os.getenv("SECRET_KEY", "change-me")
        self.access_token_expire_minutes = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
        self.storage_dir = os.getenv("STORAGE_DIR", "storage")
        self.admin_email = os.getenv("ADMIN_EMAIL", "")
        self.admin_password = os.getenv("ADMIN_PASSWORD", "")


settings = Settings()
