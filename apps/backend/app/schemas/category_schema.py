from datetime import datetime
from pydantic import BaseModel, Field, field_validator, ConfigDict

class CategoryBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=60, description="Nome da categoria")
    description: str | None = Field(None, max_length=255, description="Descrição curta")
    icon: str | None = Field("utensils", max_length=50, description="Ícone representativo")
    display_order: int = Field(0, ge=0, description="Ordem de exibição")
    is_active: bool = Field(True, description="Categoria ativa no catálogo")

    @field_validator("name")
    @classmethod
    def validate_name_not_blank(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("O nome da categoria deve ter pelo menos 2 caracteres.")
        return cleaned

class CategoryCreate(CategoryBase):
    pass

class CategoryUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=60)
    description: str | None = Field(None, max_length=255)
    icon: str | None = Field(None, max_length=50)
    display_order: int | None = Field(None, ge=0)
    is_active: bool | None = None

    @field_validator("name")
    @classmethod
    def validate_name_not_blank(cls, v: str | None) -> str | None:
        if v is not None:
            cleaned = v.strip()
            if len(cleaned) < 2:
                raise ValueError("O nome da categoria deve ter pelo menos 2 caracteres.")
            return cleaned
        return v

class CategoryResponse(CategoryBase):
    id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
