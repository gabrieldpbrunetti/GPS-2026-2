from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field, field_validator, ConfigDict
from apps.backend.app.schemas.cart_schema import CartItemInput

ALLOWED_PAYMENT_METHODS = {"COUNTER", "PIX_SIMULATED", "CARD_SIMULATED"}
ORDER_STATUSES = {"RECEIVED", "IN_PREPARATION", "READY", "COMPLETED", "CANCELLED"}

class OrderCreate(BaseModel):
    customer_name: str | None = Field(None, max_length=60, description="Primeiro nome opcional")
    payment_method: str = Field("COUNTER", description="Método simulado (COUNTER, PIX_SIMULATED, CARD_SIMULATED)")
    idempotency_key: str = Field(..., min_length=8, max_length=64, description="Chave única para evitar duplicidade")
    notes: str | None = Field(None, max_length=255)
    items: list[CartItemInput] = Field(..., min_length=1, description="Itens do pedido")

    @field_validator("payment_method")
    @classmethod
    def validate_payment_method(cls, v: str) -> str:
        if v not in ALLOWED_PAYMENT_METHODS:
            raise ValueError(f"Método de pagamento inválido. Permitidos: {sorted(ALLOWED_PAYMENT_METHODS)}")
        return v

    @field_validator("customer_name")
    @classmethod
    def sanitize_customer_name(cls, v: str | None) -> str | None:
        if v is None:
            return None
        cleaned = v.strip()
        return cleaned if cleaned else None

class OrderStatusUpdate(BaseModel):
    status: str = Field(..., description="Novo status do pedido")

    @field_validator("status")
    @classmethod
    def validate_status(cls, v: str) -> str:
        if v not in ORDER_STATUSES:
            raise ValueError(f"Status inválido. Permitidos: {sorted(ORDER_STATUSES)}")
        return v

class OrderItemModifierResponse(BaseModel):
    id: str
    modifier_id: int
    modifier_name: str
    extra_price: Decimal

    model_config = ConfigDict(from_attributes=True)

class OrderItemResponse(BaseModel):
    id: str
    product_id: int
    product_name: str
    unit_price: Decimal
    quantity: int
    subtotal: Decimal
    controlled_notes: str | None = None
    modifiers: list[OrderItemModifierResponse] = []

    model_config = ConfigDict(from_attributes=True)

class OrderResponse(BaseModel):
    id: str
    order_number: int
    customer_name: str | None = None
    status: str
    payment_method: str
    total_amount: Decimal
    idempotency_key: str
    notes: str | None = None
    created_at: datetime
    updated_at: datetime
    items: list[OrderItemResponse] = []

    model_config = ConfigDict(from_attributes=True)
