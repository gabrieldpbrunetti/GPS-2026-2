from decimal import Decimal
from pydantic import BaseModel, ConfigDict

class TotemProductResponse(BaseModel):
    id: int
    category_id: int
    name: str
    description: str | None = None
    image_url: str | None = None
    base_price: Decimal
    is_available: bool
    display_order: int

    model_config = ConfigDict(from_attributes=True)

class TotemCategoryCatalogResponse(BaseModel):
    id: int
    name: str
    icon: str | None = None
    display_order: int
    products: list[TotemProductResponse]

    model_config = ConfigDict(from_attributes=True)
