import re
from datetime import datetime
from pydantic import BaseModel, Field, field_validator, ConfigDict

HEX_COLOR_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")

class StoreSettingsUpdate(BaseModel):
    store_name: str = Field(..., min_length=2, max_length=100, description="Nome do estabelecimento")
    logo_url: str | None = Field(None, max_length=500, description="URL da logomarca (opcional)")
    primary_color: str = Field("#E11D48", description="Cor primária em hex (#RRGGBB)")
    secondary_color: str = Field("#0F172A", description="Cor secundária em hex (#RRGGBB)")

    @field_validator("store_name")
    @classmethod
    def validate_store_name(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("O nome do estabelecimento deve ter ao menos 2 caracteres.")
        return cleaned

    @field_validator("primary_color", "secondary_color")
    @classmethod
    def validate_hex_color(cls, v: str) -> str:
        cleaned = v.strip()
        if not HEX_COLOR_RE.match(cleaned):
            raise ValueError("A cor deve estar no formato hexadecimal #RRGGBB (ex: #E11D48).")
        return cleaned.upper()

    @field_validator("logo_url")
    @classmethod
    def sanitize_logo_url(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned if cleaned else None

class StoreSettingsResponse(BaseModel):
    id: int
    store_name: str
    logo_url: str | None = None
    primary_color: str
    secondary_color: str
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
