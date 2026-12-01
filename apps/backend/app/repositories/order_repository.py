from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload
from apps.backend.app.models.order import Order, OrderItem

class OrderRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    def _base_query(self):
        return select(Order).options(
            selectinload(Order.items).selectinload(OrderItem.modifiers)
        )

    async def get_by_id(self, order_id: str) -> Order | None:
        result = await self.session.execute(
            self._base_query().where(Order.id == order_id)
        )
        return result.scalars().first()

    async def get_by_idempotency_key(self, key: str) -> Order | None:
        result = await self.session.execute(
            self._base_query().where(Order.idempotency_key == key)
        )
        return result.scalars().first()

    async def get_next_order_number(self) -> int:
        result = await self.session.execute(select(func.max(Order.order_number)))
        current_max = result.scalar()
        return (current_max + 1) if current_max is not None else 101

    async def list_all(self, statuses: list[str] | None = None) -> list[Order]:
        query = self._base_query()
        if statuses:
            query = query.where(Order.status.in_(statuses))
        query = query.order_by(Order.created_at.desc(), Order.order_number.desc())
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def create(self, order: Order) -> Order:
        self.session.add(order)
        await self.session.commit()
        await self.session.refresh(order)
        return await self.get_by_id(order.id)  # type: ignore

    async def update(self, order: Order) -> Order:
        await self.session.commit()
        await self.session.refresh(order)
        return await self.get_by_id(order.id)  # type: ignore
