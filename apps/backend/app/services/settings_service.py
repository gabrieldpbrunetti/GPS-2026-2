from apps.backend.app.models.store_settings import StoreSettings
from apps.backend.app.repositories.settings_repository import SettingsRepository
from apps.backend.app.schemas.settings_schema import StoreSettingsUpdate

class SettingsService:
    def __init__(self, settings_repo: SettingsRepository):
        self.settings_repo = settings_repo

    async def get_settings(self) -> StoreSettings:
        existing = await self.settings_repo.get_singleton()
        if existing:
            return existing
        default_settings = StoreSettings(
            id=1,
            store_name="TotemFlex",
            logo_url=None,
            primary_color="#E11D48",
            secondary_color="#0F172A",
        )
        return await self.settings_repo.save(default_settings)

    async def update_settings(self, data: StoreSettingsUpdate) -> StoreSettings:
        settings = await self.get_settings()
        settings.store_name = data.store_name
        settings.logo_url = data.logo_url
        settings.primary_color = data.primary_color
        settings.secondary_color = data.secondary_color
        return await self.settings_repo.save(settings)
