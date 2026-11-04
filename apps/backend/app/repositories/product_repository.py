from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from apps.backend.app.models.product import Product

class ProductRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_by_id(self, product_id: int, include_deleted: bool = False) -> Product | None:
        query = select(Product).where(Product.id == product_id)
        if not include_deleted:
            query = query.where(Product.is_deleted == False)
        result = await self.session.execute(query)
        return result.scalars().first()

    async def list_all(
        self, 
        include_deleted: bool = False, 
        is_available: bool | None = None,
        category_id: int | None = None
    ) -> list[Product]:
        query = select(Product)
        if not include_deleted:
            query = query.where(Product.is_deleted == False)
        if is_available is not None:
            query = query.where(Product.is_available == is_available)
        if category_id is not None:
            query = query.where(Product.category_id == category_id)
            
        query = query.order_by(Product.display_order.asc(), Product.id.desc())
        result = await self.session.execute(query)
        return list(result.scalars().all())

    async def create(self, product: Product) -> Product:
        self.session.add(product)
        await self.session.commit()
        await self.session.refresh(product)
        return product

    async def update(self, product: Product) -> Product:
        await self.session.commit()
        await self.session.refresh(product)
        return product

    async def soft_delete(self, product: Product) -> Product:
        # Desativa e oculta da lista ativa, preservando o histórico físico
        product.is_deleted = True
        product.is_available = False
        await self.session.commit()
        await self.session.refresh(product)
        return product
