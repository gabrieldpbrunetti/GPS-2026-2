from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from apps.backend.app.models.store_settings import StoreSettings

class SettingsRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get_singleton(self) -> StoreSettings | None:
        result = await self.session.execute(select(StoreSettings).where(StoreSettings.id == 1))
        return result.scalars().first()

    async def save(self, settings: StoreSettings) -> StoreSettings:
        self.session.add(settings)
        await self.session.commit()
        await self.session.refresh(settings)
        return settings
