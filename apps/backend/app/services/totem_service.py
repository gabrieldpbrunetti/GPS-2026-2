from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.schemas.totem_schema import (
    TotemCategoryCatalogResponse,
    TotemProductResponse,
    TotemModifierResponse,
)

class TotemService:
    def __init__(self, category_repo: CategoryRepository, product_repo: ProductRepository):
        self.category_repo = category_repo
        self.product_repo = product_repo

    def _to_totem_product(self, product) -> TotemProductResponse:
        active_modifiers = [
            TotemModifierResponse.model_validate(m)
            for m in (product.modifiers or [])
            if not m.is_deleted
        ]
        return TotemProductResponse(
            id=product.id,
            category_id=product.category_id,
            name=product.name,
            description=product.description,
            image_url=product.image_url,
            base_price=product.base_price,
            is_available=product.is_available,
            display_order=product.display_order,
            modifiers=active_modifiers,
        )

    async def get_catalog(self) -> list[TotemCategoryCatalogResponse]:
        """Retorna o cardápio estruturado para exibição no totem (apenas categorias ativas)."""
        categories = await self.category_repo.list_all(include_inactive=False)
        result = []
        for cat in categories:
            products = await self.product_repo.list_all(
                include_deleted=False,
                category_id=cat.id
            )
            result.append(
                TotemCategoryCatalogResponse(
                    id=cat.id,
                    name=cat.name,
                    icon=cat.icon,
                    display_order=cat.display_order,
                    products=[self._to_totem_product(p) for p in products]
                )
            )
        return result

    async def get_products(self) -> list[TotemProductResponse]:
        """Retorna a lista direta de produtos visíveis no totem (não deletados e em categorias ativas)."""
        categories = await self.category_repo.list_all(include_inactive=False)
        active_cat_ids = {c.id for c in categories}
        products = await self.product_repo.list_all(include_deleted=False)
        return [
            self._to_totem_product(p)
            for p in products
            if p.category_id in active_cat_ids
        ]
