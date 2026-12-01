from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.services.product_service import ProductService
from apps.backend.app.schemas.product_schema import (
    ProductCreate, 
    ProductUpdate, 
    ProductResponse, 
    ProductStatusUpdate
)

router = APIRouter(prefix="/admin/products", tags=["Admin Products"])

def get_product_service(db: AsyncSession = Depends(get_db)) -> ProductService:
    product_repo = ProductRepository(db)
    category_repo = CategoryRepository(db)
    modifier_repo = ModifierRepository(db)
    return ProductService(product_repo, category_repo, modifier_repo)

@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    data: ProductCreate,
    service: ProductService = Depends(get_product_service)
):
    """Cadastra um novo produto usando uma categoria existente ou de demonstração."""
    return await service.create_product(data)

@router.get("", response_model=list[ProductResponse])
async def list_products(
    include_deleted: bool = False,
    is_available: bool | None = None,
    category_id: int | None = None,
    service: ProductService = Depends(get_product_service)
):
    """Lista todos os produtos cadastrados com filtros opcionais."""
    return await service.list_products(
        include_deleted=include_deleted,
        is_available=is_available,
        category_id=category_id
    )

@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: int,
    service: ProductService = Depends(get_product_service)
):
    """Consulta os detalhes de um produto específico."""
    return await service.get_product(product_id)

@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    data: ProductUpdate,
    service: ProductService = Depends(get_product_service)
):
    """Atualiza dados do produto (nome, preço, descrição, disponibilidade)."""
    return await service.update_product(product_id, data)

@router.patch("/{product_id}/availability", response_model=ProductResponse)
async def toggle_availability(
    product_id: int,
    data: ProductStatusUpdate,
    service: ProductService = Depends(get_product_service)
):
    """Alterna rapidamente o status de disponibilidade do produto."""
    return await service.update_availability(product_id, data)

@router.delete("/{product_id}", response_model=ProductResponse)
async def deactivate_product(
    product_id: int,
    service: ProductService = Depends(get_product_service)
):
    """Desativa o produto sem exclusão física, preservando o histórico."""
    return await service.deactivate_product(product_id)
