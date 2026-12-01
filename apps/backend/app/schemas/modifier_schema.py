from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, field_validator, ConfigDict

class ModifierBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100, description="Nome do adicional")
    group_name: str = Field("Adicionais", min_length=2, max_length=50, description="Grupo do adicional")
    price: Decimal = Field(..., ge=0, le=9999.99, description="Preço adicional (>= 0)")
    is_available: bool = Field(True, description="Disponibilidade do adicional")

    @field_validator("name", "group_name")
    @classmethod
    def validate_not_blank(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("O campo deve ter pelo menos 2 caracteres.")
        return cleaned

class ModifierCreate(ModifierBase):
    pass

class ModifierUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=100)
    group_name: str | None = Field(None, min_length=2, max_length=50)
    price: Decimal | None = Field(None, ge=0, le=9999.99)
    is_available: bool | None = None

    @field_validator("name", "group_name")
    @classmethod
    def validate_not_blank(cls, v: str | None) -> str | None:
        if v is not None:
            cleaned = v.strip()
            if len(cleaned) < 2:
                raise ValueError("O campo deve ter pelo menos 2 caracteres.")
            return cleaned
        return v

class ModifierAvailabilityUpdate(BaseModel):
    is_available: bool = Field(..., description="Disponibilidade imediata do adicional")

class ModifierResponse(ModifierBase):
    id: int
    is_deleted: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
