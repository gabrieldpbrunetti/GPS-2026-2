from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from apps.backend.app.models.category import Category

class CategoryRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, category_id: int) -> Category | None:
        result = await self.session.execute(
            select(Category).where(Category.id == category_id, Category.is_active == True)
        )
        return result.scalars().first()

    async def get_first_demo_category(self) -> Category | None:
        result = await self.session.execute(
            select(Category).where(Category.is_active == True).order_by(Category.id.asc()).limit(1)
        )
        return result.scalars().first()

    async def list_all(self) -> list[Category]:
        result = await self.session.execute(
            select(Category).where(Category.is_active == True).order_by(Category.display_order.asc(), Category.id.asc())
        )
        return list(result.scalars().all())
