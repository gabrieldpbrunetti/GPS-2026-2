from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, field_validator, ConfigDict
from apps.backend.app.schemas.modifier_schema import ModifierResponse

class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=120, description="Nome do produto")
    description: str | None = Field(None, max_length=500, description="Descrição detalhada")
    image_url: str | None = Field(None, description="URL da imagem ilustrativa")
    base_price: Decimal = Field(..., gt=0, le=99999.99, description="Preço unitário em reais (deve ser > 0)")
    is_available: bool = Field(True, description="Disponibilidade imediata para venda")

    @field_validator("name")
    @classmethod
    def validate_name_not_blank(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("O nome do produto não pode ser vazio ou conter apenas espaços.")
        return cleaned

class ProductCreate(ProductBase):
    category_id: int | None = Field(None, description="ID da categoria. Se omitido, usa a categoria de demonstração padrão.")
    modifier_ids: list[int] = Field(default_factory=list, description="Lista de IDs de adicionais associados")

class ProductUpdate(BaseModel):
    name: str | None = Field(None, min_length=2, max_length=120)
    description: str | None = Field(None, max_length=500)
    image_url: str | None = None
    base_price: Decimal | None = Field(None, gt=0, le=99999.99)
    is_available: bool | None = None
    category_id: int | None = None
    modifier_ids: list[int] | None = None

    @field_validator("name")
    @classmethod
    def validate_name_not_blank(cls, v: str | None) -> str | None:
        if v is not None:
            cleaned = v.strip()
            if not cleaned:
                raise ValueError("O nome do produto não pode ser vazio.")
            return cleaned
        return v

class ProductStatusUpdate(BaseModel):
    is_available: bool = Field(..., description="Novo estado de disponibilidade (ativo/desativado)")

class ProductResponse(ProductBase):
    id: int
    category_id: int
    is_deleted: bool
    display_order: int
    created_at: datetime
    updated_at: datetime
    modifiers: list[ModifierResponse] = []

    model_config = ConfigDict(from_attributes=True)
