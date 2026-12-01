from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from apps.backend.app.models.category import Category

class CategoryRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, category_id: int, include_inactive: bool = False) -> Category | None:
        query = select(Category).where(Category.id == category_id)
        if not include_inactive:
            query = query.where(Category.is_active == True)
        result = await self.session.execute(query)
        return result.scalars().first()

    async def get_first_demo_category(self) -> Category | None:
        result = await self.session.execute(
            select(Category).where(Category.is_active == True).order_by(Category.id.asc()).limit(1)
        )
        return result.scalars().first()

    async def list_all(self, include_inactive: bool = False) -> list[Category]:
        query = select(Category)
        if not include_inactive:
            query = query.where(Category.is_active == True)
        query = query.order_by(Category.display_order.asc(), Category.id.asc())
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def create(self, category: Category) -> Category:
        self.session.add(category)
        await self.session.commit()
        await self.session.refresh(category)
        return category

    async def update(self, category: Category) -> Category:
        await self.session.commit()
        await self.session.refresh(category)
        return category

    async def deactivate(self, category: Category) -> Category:
        category.is_active = False
        await self.session.commit()
        await self.session.refresh(category)
        return category
