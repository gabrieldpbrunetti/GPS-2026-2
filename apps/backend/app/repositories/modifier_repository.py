from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from apps.backend.app.models.modifier import Modifier

class ModifierRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, modifier_id: int, include_deleted: bool = False) -> Modifier | None:
        query = select(Modifier).where(Modifier.id == modifier_id)
        if not include_deleted:
            query = query.where(Modifier.is_deleted == False)
        result = await self.session.execute(query)
        return result.scalars().first()

    async def get_by_ids(self, modifier_ids: list[int], include_deleted: bool = False) -> list[Modifier]:
        if not modifier_ids:
            return []
        query = select(Modifier).where(Modifier.id.in_(modifier_ids))
        if not include_deleted:
            query = query.where(Modifier.is_deleted == False)
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def list_all(
        self,
        include_deleted: bool = False,
        is_available: bool | None = None
    ) -> list[Modifier]:
        query = select(Modifier)
        if not include_deleted:
            query = query.where(Modifier.is_deleted == False)
        if is_available is not None:
            query = query.where(Modifier.is_available == is_available)
        query = query.order_by(Modifier.group_name.asc(), Modifier.name.asc())
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def create(self, modifier: Modifier) -> Modifier:
        self.session.add(modifier)
        await self.session.commit()
        await self.session.refresh(modifier)
        return modifier

    async def update(self, modifier: Modifier) -> Modifier:
        await self.session.commit()
        await self.session.refresh(modifier)
        return modifier

    async def soft_delete(self, modifier: Modifier) -> Modifier:
        modifier.is_deleted = True
        modifier.is_available = False
        await self.session.commit()
        await self.session.refresh(modifier)
        return modifier
