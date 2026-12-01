from decimal import Decimal
from pydantic import BaseModel, ConfigDict

class TotemModifierResponse(BaseModel):
    id: int
    name: str
    group_name: str
    price: Decimal
    is_available: bool

    model_config = ConfigDict(from_attributes=True)

class TotemProductResponse(BaseModel):
    id: int
    category_id: int
    name: str
    description: str | None = None
    image_url: str | None = None
    base_price: Decimal
    is_available: bool
    display_order: int
    modifiers: list[TotemModifierResponse] = []

    model_config = ConfigDict(from_attributes=True)

class TotemCategoryCatalogResponse(BaseModel):
    id: int
    name: str
    icon: str | None = None
    display_order: int
    products: list[TotemProductResponse]

    model_config = ConfigDict(from_attributes=True)
