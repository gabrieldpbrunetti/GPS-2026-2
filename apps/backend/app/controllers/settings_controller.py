from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.settings_repository import SettingsRepository
from apps.backend.app.services.settings_service import SettingsService
from apps.backend.app.schemas.settings_schema import StoreSettingsResponse, StoreSettingsUpdate

router = APIRouter(tags=["Settings"])

def get_settings_service(db: AsyncSession = Depends(get_db)) -> SettingsService:
    return SettingsService(SettingsRepository(db))

@router.get("/settings/public", response_model=StoreSettingsResponse)
async def get_public_settings(
    service: SettingsService = Depends(get_settings_service),
):
    """Retorna a identidade visual configurada do estabelecimento para o totem."""
    return await service.get_settings()

@router.put("/admin/settings", response_model=StoreSettingsResponse)
async def update_admin_settings(
    data: StoreSettingsUpdate,
    service: SettingsService = Depends(get_settings_service),
):
    """Atualiza nome, logomarca e cores do estabelecimento."""
    return await service.update_settings(data)
