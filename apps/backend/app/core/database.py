from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy import select
from apps.backend.app.core.config import settings
from apps.backend.app.models.base import Base
from apps.backend.app.models.category import Category
from apps.backend.app.models.product import Product
from apps.backend.app.models.modifier import Modifier
from apps.backend.app.models.order import Order, OrderItem, OrderItemModifier
from apps.backend.app.models.store_settings import StoreSettings

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    future=True,
    pool_pre_ping=True
)

async_session_factory = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

async def init_db() -> None:
    """Cria as tabelas e garante a existência da categoria de demonstração."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with async_session_factory() as session:
        result = await session.execute(select(Category).limit(1))
        category = result.scalars().first()
        if not category:
            demo_category = Category(
                name=settings.DEMO_CATEGORY_NAME,
                description="Categoria padrão para validação do incremento TF-01",
                icon=settings.DEMO_CATEGORY_ICON,
                display_order=1,
                is_active=True
            )
            session.add(demo_category)
            await session.commit()

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency para injeção de sessão assíncrona nos controllers."""
    async with async_session_factory() as session:
        try:
            yield session
        finally:
            await session.close()
