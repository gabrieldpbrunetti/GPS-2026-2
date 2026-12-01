from decimal import Decimal
from pydantic import BaseModel, Field, field_validator

CONTROLLED_NOTES_ALLOWED = [
    "Sem cebola",
    "Sem picles",
    "Sem tomate",
    "Sem alface",
    "Sem molho",
    "Molho à parte",
    "Ponto bem passado",
]

class CartItemInput(BaseModel):
    product_id: int
    quantity: int = Field(..., ge=1, le=99, description="Quantidade entre 1 e 99")
    modifier_ids: list[int] = Field(default_factory=list)
    controlled_notes: list[str] = Field(default_factory=list)

    @field_validator("controlled_notes")
    @classmethod
    def validate_controlled_notes(cls, v: list[str]) -> list[str]:
        invalid = [note for note in v if note not in CONTROLLED_NOTES_ALLOWED]
        if invalid:
            raise ValueError(f"Observação(ões) não permitida(s): {invalid}")
        return list(dict.fromkeys(v))

class CartPreviewRequest(BaseModel):
    items: list[CartItemInput] = Field(..., min_length=1, description="Itens do carrinho")

class CartItemPreviewResponse(BaseModel):
    product_id: int
    product_name: str
    quantity: int
    base_price: Decimal
    modifiers_total: Decimal
    unit_price: Decimal
    subtotal: Decimal
    modifier_names: list[str]
    controlled_notes: list[str]

class CartPreviewResponse(BaseModel):
    items: list[CartItemPreviewResponse]
    total_items: int
    total_amount: Decimal
