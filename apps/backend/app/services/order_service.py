from decimal import Decimal
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from apps.backend.app.models.order import Order, OrderItem, OrderItemModifier
from apps.backend.app.repositories.order_repository import OrderRepository
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.schemas.order_schema import OrderCreate

VALID_STATUS_TRANSITIONS: dict[str, set[str]] = {
    "RECEIVED": {"IN_PREPARATION", "CANCELLED"},
    "IN_PREPARATION": {"READY", "CANCELLED"},
    "READY": {"COMPLETED"},
    "COMPLETED": set(),
    "CANCELLED": set(),
}

class OrderService:
    def __init__(
        self,
        order_repo: OrderRepository,
        product_repo: ProductRepository,
        modifier_repo: ModifierRepository,
    ):
        self.order_repo = order_repo
        self.product_repo = product_repo
        self.modifier_repo = modifier_repo

    async def create_order(self, data: OrderCreate) -> tuple[Order, bool]:
        """Cria um pedido garantindo idempotência e recálculo de preços no servidor.
        Retorna (order, created_new).
        """
        existing = await self.order_repo.get_by_idempotency_key(data.idempotency_key)
        if existing:
            return existing, False

        total_amount = Decimal("0.00")
        order_items: list[OrderItem] = []

        for item in data.items:
            product = await self.product_repo.get_by_id(item.product_id, include_deleted=False)
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Produto ID {item.product_id} não encontrado."
                )
            if not product.is_available:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Produto '{product.name}' está indisponível."
                )

            allowed_mod_ids = {m.id for m in (product.modifiers or []) if not m.is_deleted}
            modifiers_total = Decimal("0.00")
            item_modifiers: list[OrderItemModifier] = []

            if item.modifier_ids:
                unique_mod_ids = list(dict.fromkeys(item.modifier_ids))
                mods = await self.modifier_repo.get_by_ids(unique_mod_ids, include_deleted=False)
                mods_by_id = {m.id: m for m in mods}
                for mid in unique_mod_ids:
                    mod = mods_by_id.get(mid)
                    if not mod or mid not in allowed_mod_ids:
                        raise HTTPException(
                            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                            detail=f"Adicional ID {mid} inválido para '{product.name}'."
                        )
                    if not mod.is_available:
                        raise HTTPException(
                            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                            detail=f"Adicional '{mod.name}' está esgotado."
                        )
                    extra_price = Decimal(str(mod.price))
                    modifiers_total += extra_price
                    item_modifiers.append(
                        OrderItemModifier(
                            modifier_id=mod.id,
                            modifier_name=mod.name,
                            extra_price=extra_price,
                        )
                    )

            unit_price = Decimal(str(product.base_price)) + modifiers_total
            subtotal = unit_price * item.quantity
            total_amount += subtotal

            order_items.append(
                OrderItem(
                    product_id=product.id,
                    product_name=product.name,
                    unit_price=unit_price,
                    quantity=item.quantity,
                    subtotal=subtotal,
                    controlled_notes=", ".join(item.controlled_notes) if item.controlled_notes else None,
                    modifiers=item_modifiers,
                )
            )

        order_number = await self.order_repo.get_next_order_number()
        order = Order(
            order_number=order_number,
            customer_name=data.customer_name,
            status="RECEIVED",
            payment_method=data.payment_method,
            total_amount=total_amount,
            idempotency_key=data.idempotency_key,
            notes=data.notes,
            items=order_items,
        )

        try:
            created = await self.order_repo.create(order)
            return created, True
        except IntegrityError:
            await self.order_repo.session.rollback()
            existing_after_race = await self.order_repo.get_by_idempotency_key(data.idempotency_key)
            if existing_after_race:
                return existing_after_race, False
            raise

    async def get_order(self, order_id: str) -> Order:
        order = await self.order_repo.get_by_id(order_id)
        if not order:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Pedido {order_id} não encontrado."
            )
        return order

    async def list_orders(self, statuses: list[str] | None = None) -> list[Order]:
        return await self.order_repo.list_all(statuses=statuses)

    async def update_order_status(self, order_id: str, new_status: str) -> Order:
        order = await self.get_order(order_id)
        allowed = VALID_STATUS_TRANSITIONS.get(order.status, set())
        if new_status not in allowed:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Transição inválida de '{order.status}' para '{new_status}'. Permitidas: {sorted(allowed)}"
            )
        order.status = new_status
        return await self.order_repo.update(order)
