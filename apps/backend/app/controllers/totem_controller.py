from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.services.totem_service import TotemService
from apps.backend.app.services.cart_service import CartService
from apps.backend.app.schemas.totem_schema import TotemCategoryCatalogResponse, TotemProductResponse
from apps.backend.app.schemas.cart_schema import CartPreviewRequest, CartPreviewResponse, CONTROLLED_NOTES_ALLOWED

router = APIRouter(prefix="/totem", tags=["Totem"])

def get_totem_service(db: AsyncSession = Depends(get_db)) -> TotemService:
    category_repo = CategoryRepository(db)
    product_repo = ProductRepository(db)
    return TotemService(category_repo, product_repo)

def get_cart_service(db: AsyncSession = Depends(get_db)) -> CartService:
    return CartService(ProductRepository(db), ModifierRepository(db))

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

@router.get("/notes-options", response_model=list[str])
async def get_controlled_notes():
    """Retorna a lista de observações controladas permitidas no totem."""
    return CONTROLLED_NOTES_ALLOWED

@router.post("/cart/preview", response_model=CartPreviewResponse)
async def preview_cart(
    data: CartPreviewRequest,
    service: CartService = Depends(get_cart_service)
):
    """Valida itens, adicionais, quantidades e calcula o total do carrinho."""
    return await service.preview_cart(data)
