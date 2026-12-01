from decimal import Decimal
from fastapi import HTTPException, status
from apps.backend.app.models.product import Product
from apps.backend.app.models.modifier import Modifier
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.schemas.product_schema import ProductCreate, ProductUpdate, ProductStatusUpdate

class ProductService:
    def __init__(
        self,
        product_repo: ProductRepository,
        category_repo: CategoryRepository,
        modifier_repo: ModifierRepository | None = None,
    ):
        self.product_repo = product_repo
        self.category_repo = category_repo
        self.modifier_repo = modifier_repo

    async def _resolve_modifiers(self, modifier_ids: list[int]) -> list[Modifier]:
        if not modifier_ids:
            return []
        if not self.modifier_repo:
            return []
        unique_ids = list(dict.fromkeys(modifier_ids))
        modifiers = await self.modifier_repo.get_by_ids(unique_ids, include_deleted=False)
        found_ids = {m.id for m in modifiers}
        missing = [mid for mid in unique_ids if mid not in found_ids]
        if missing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Adicional(is) não encontrado(s): {missing}"
            )
        return modifiers

    async def create_product(self, data: ProductCreate) -> Product:
        # T05: Validação explícita de regras de negócio
        if data.base_price <= Decimal("0.00"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="O preço base deve ser estritamente maior que zero."
            )
        
        # Categoria de demonstração pré-existente
        category_id = data.category_id
        if category_id is None:
            demo_cat = await self.category_repo.get_first_demo_category()
            if not demo_cat:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Nenhuma categoria de demonstração disponível no sistema."
                )
            category_id = demo_cat.id
        else:
            category = await self.category_repo.get_by_id(category_id)
            if not category:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Categoria com ID {category_id} não encontrada."
                )

        modifiers = await self._resolve_modifiers(data.modifier_ids)

        product = Product(
            category_id=category_id,
            name=data.name,
            description=data.description,
            image_url=data.image_url,
            base_price=data.base_price,
            is_available=data.is_available,
            is_deleted=False,
            modifiers=modifiers,
        )
        return await self.product_repo.create(product)

    async def get_product(self, product_id: int, include_deleted: bool = False) -> Product:
        product = await self.product_repo.get_by_id(product_id, include_deleted=include_deleted)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Produto com ID {product_id} não encontrado."
            )
        return product

    async def list_products(
        self, 
        include_deleted: bool = False, 
        is_available: bool | None = None,
        category_id: int | None = None
    ) -> list[Product]:
        return await self.product_repo.list_all(
            include_deleted=include_deleted,
            is_available=is_available,
            category_id=category_id
        )

    async def update_product(self, product_id: int, data: ProductUpdate) -> Product:
        product = await self.get_product(product_id, include_deleted=False)

        # T05: Validação caso preço seja enviado na edição
        if data.base_price is not None and data.base_price <= Decimal("0.00"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="O preço base deve ser estritamente maior que zero."
            )

        if data.category_id is not None:
            category = await self.category_repo.get_by_id(data.category_id)
            if not category:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Categoria com ID {data.category_id} não encontrada."
                )
            product.category_id = data.category_id

        if data.modifier_ids is not None:
            product.modifiers = await self._resolve_modifiers(data.modifier_ids)

        if data.name is not None:
            product.name = data.name
        if data.description is not None:
            product.description = data.description
        if data.image_url is not None:
            product.image_url = data.image_url
        if data.base_price is not None:
            product.base_price = data.base_price
        if data.is_available is not None:
            product.is_available = data.is_available

        return await self.product_repo.update(product)

    async def update_availability(self, product_id: int, status_update: ProductStatusUpdate) -> Product:
        """Altera a disponibilidade rápida (Ativo / Inativo) mantendo o produto."""
        product = await self.get_product(product_id, include_deleted=False)
        product.is_available = status_update.is_available
        return await self.product_repo.update(product)

    async def deactivate_product(self, product_id: int) -> Product:
        """T03: Desativa o produto preservando o histórico (Soft Delete)."""
        product = await self.get_product(product_id, include_deleted=False)
        return await self.product_repo.soft_delete(product)
