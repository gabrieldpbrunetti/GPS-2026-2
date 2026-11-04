from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.services.totem_service import TotemService
from apps.backend.app.schemas.totem_schema import TotemCategoryCatalogResponse, TotemProductResponse

router = APIRouter(prefix="/totem", tags=["Totem"])

def get_totem_service(db: AsyncSession = Depends(get_db)) -> TotemService:
    category_repo = CategoryRepository(db)
    product_repo = ProductRepository(db)
    return TotemService(category_repo, product_repo)

@router.get("/catalog", response_model=list[TotemCategoryCatalogResponse])
async def get_totem_catalog(
    service: TotemService = Depends(get_totem_service)
):
    """Retorna as categorias ativas e seus respectivos produtos para exibição no totem."""
    return await service.get_catalog()

@router.get("/products", response_model=list[TotemProductResponse])
async def get_totem_products(
    service: TotemService = Depends(get_totem_service)
):
    """Retorna os produtos ativos para o totem."""
    return await service.get_products()
