from fastapi import HTTPException, status
from apps.backend.app.models.category import Category
from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.schemas.category_schema import CategoryCreate, CategoryUpdate

class CategoryService:
    def __init__(self, category_repo: CategoryRepository):
        self.category_repo = category_repo

    async def list_categories(self, include_inactive: bool = False) -> list[Category]:
        return await self.category_repo.list_all(include_inactive=include_inactive)

    async def get_category(self, category_id: int, include_inactive: bool = False) -> Category:
        category = await self.category_repo.get_by_id(category_id, include_inactive=include_inactive)
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Categoria com ID {category_id} não encontrada."
            )
        return category

    async def create_category(self, data: CategoryCreate) -> Category:
        category = Category(
            name=data.name,
            description=data.description,
            icon=data.icon or "utensils",
            display_order=data.display_order,
            is_active=data.is_active
        )
        return await self.category_repo.create(category)

    async def update_category(self, category_id: int, data: CategoryUpdate) -> Category:
        category = await self.get_category(category_id, include_inactive=True)
        if data.name is not None:
            category.name = data.name
        if data.description is not None:
            category.description = data.description
        if data.icon is not None:
            category.icon = data.icon
        if data.display_order is not None:
            category.display_order = data.display_order
        if data.is_active is not None:
            category.is_active = data.is_active
        return await self.category_repo.update(category)

    async def deactivate_category(self, category_id: int) -> Category:
        category = await self.get_category(category_id, include_inactive=True)
        return await self.category_repo.deactivate(category)
