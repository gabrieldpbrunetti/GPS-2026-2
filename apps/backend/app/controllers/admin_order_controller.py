from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.order_repository import OrderRepository
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.services.order_service import OrderService
from apps.backend.app.schemas.order_schema import OrderResponse, OrderStatusUpdate

router = APIRouter(prefix="/admin/orders", tags=["Admin Orders"])

def get_order_service(db: AsyncSession = Depends(get_db)) -> OrderService:
    return OrderService(
        OrderRepository(db),
        ProductRepository(db),
        ModifierRepository(db),
    )

@router.get("", response_model=list[OrderResponse])
async def list_admin_orders(
    status: str | None = Query(None, description="Lista separada por vírgula de status (ex: RECEIVED,IN_PREPARATION)"),
    service: OrderService = Depends(get_order_service),
):
    """Lista pedidos para o painel administrativo / KDS."""
    statuses = [s.strip() for s in status.split(",") if s.strip()] if status else None
    return await service.list_orders(statuses=statuses)

@router.get("/{order_id}", response_model=OrderResponse)
async def get_admin_order(
    order_id: str,
    service: OrderService = Depends(get_order_service),
):
    """Consulta detalhes de um pedido específico no painel administrativo."""
    return await service.get_order(order_id)

@router.patch("/{order_id}/status", response_model=OrderResponse)
async def update_order_status(
    order_id: str,
    data: OrderStatusUpdate,
    service: OrderService = Depends(get_order_service),
):
    """Atualiza o status do pedido validando as transições permitidas."""
    return await service.update_order_status(order_id, data.status)
