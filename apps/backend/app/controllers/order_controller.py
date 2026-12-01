from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.order_repository import OrderRepository
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.services.order_service import OrderService
from apps.backend.app.schemas.order_schema import OrderCreate, OrderResponse

router = APIRouter(prefix="/orders", tags=["Orders"])

def get_order_service(db: AsyncSession = Depends(get_db)) -> OrderService:
    return OrderService(
        OrderRepository(db),
        ProductRepository(db),
        ModifierRepository(db),
    )

@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    data: OrderCreate,
    response: Response,
    service: OrderService = Depends(get_order_service),
):
    """Registra um novo pedido do totem com prevenção de duplicação via idempotency_key."""
    order, created_new = await service.create_order(data)
    if not created_new:
        response.status_code = status.HTTP_200_OK
    return order

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str,
    service: OrderService = Depends(get_order_service),
):
    """Consulta um pedido pelo ID."""
    return await service.get_order(order_id)
