from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.services.category_service import CategoryService
from apps.backend.app.schemas.category_schema import CategoryCreate, CategoryUpdate, CategoryResponse

router = APIRouter(prefix="/admin/categories", tags=["Admin Categories"])

def get_category_service(db: AsyncSession = Depends(get_db)) -> CategoryService:
    return CategoryService(CategoryRepository(db))

@router.get("", response_model=list[CategoryResponse])
async def list_categories(
    include_inactive: bool = False,
    service: CategoryService = Depends(get_category_service)
):
    """Lista as categorias cadastradas (ativas por padrão, ou todas com include_inactive=true)."""
    return await service.list_categories(include_inactive=include_inactive)

@router.get("/{category_id}", response_model=CategoryResponse)
async def get_category(
    category_id: int,
    service: CategoryService = Depends(get_category_service)
):
    """Consulta uma categoria pelo ID."""
    return await service.get_category(category_id, include_inactive=True)

@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
async def create_category(
    data: CategoryCreate,
    service: CategoryService = Depends(get_category_service)
):
    """Cadastra uma nova categoria de produtos."""
    return await service.create_category(data)

@router.put("/{category_id}", response_model=CategoryResponse)
async def update_category(
    category_id: int,
    data: CategoryUpdate,
    service: CategoryService = Depends(get_category_service)
):
    """Atualiza nome, ordem, ícone ou status de uma categoria."""
    return await service.update_category(category_id, data)

@router.delete("/{category_id}", response_model=CategoryResponse)
async def deactivate_category(
    category_id: int,
    service: CategoryService = Depends(get_category_service)
):
    """Desativa a categoria sem excluí-la fisicamente."""
    return await service.deactivate_category(category_id)
