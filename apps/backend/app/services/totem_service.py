from apps.backend.app.repositories.category_repository import CategoryRepository
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.schemas.totem_schema import TotemCategoryCatalogResponse, TotemProductResponse

class TotemService:
    def __init__(self, category_repo: CategoryRepository, product_repo: ProductRepository):
        self.category_repo = category_repo
        self.product_repo = product_repo

    async def get_catalog(self) -> list[TotemCategoryCatalogResponse]:
        """Retorna o cardápio estruturado para exibição no totem horizontal."""
        categories = await self.category_repo.list_all()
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
                    products=[TotemProductResponse.model_validate(p) for p in products]
                )
            )
        return result

    async def get_products(self) -> list[TotemProductResponse]:
        """Retorna a lista direta de produtos visíveis no totem (não deletados)."""
        products = await self.product_repo.list_all(include_deleted=False)
        return [TotemProductResponse.model_validate(p) for p in products]
