import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "TotemFlex API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Defaults to SQLite for immediate local/test execution, supports PostgreSQL via env
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "sqlite+aiosqlite:///./totemflex.db"
    )
    
    DEMO_CATEGORY_NAME: str = "Lanches & Combos (Demonstração)"
    DEMO_CATEGORY_ICON: str = "burger"

    model_config = SettingsConfigDict(env_file=".env", extra="allow")

settings = Settings()
