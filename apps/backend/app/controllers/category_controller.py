from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.schemas.category_schema import CategoryResponse

router = APIRouter(prefix="/admin/categories", tags=["Admin Categories"])

def get_category_repository(db: AsyncSession = Depends(get_db)) -> CategoryRepository:
    return CategoryRepository(db)

@router.get("", response_model=list[CategoryResponse])
async def list_categories(
    repo: CategoryRepository = Depends(get_category_repository)
):
    """Lista as categorias disponíveis (incluindo a categoria de demonstração)."""
    return await repo.list_all()
