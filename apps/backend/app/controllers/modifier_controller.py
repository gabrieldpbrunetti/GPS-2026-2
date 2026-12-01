from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from apps.backend.app.core.database import get_db
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.services.modifier_service import ModifierService
from apps.backend.app.schemas.modifier_schema import (
    ModifierCreate,
    ModifierUpdate,
    ModifierAvailabilityUpdate,
    ModifierResponse,
)

router = APIRouter(prefix="/admin/modifiers", tags=["Admin Modifiers"])

def get_modifier_service(db: AsyncSession = Depends(get_db)) -> ModifierService:
    return ModifierService(ModifierRepository(db))

@router.get("", response_model=list[ModifierResponse])
async def list_modifiers(
    include_deleted: bool = False,
    is_available: bool | None = None,
    service: ModifierService = Depends(get_modifier_service)
):
    """Lista os adicionais cadastrados."""
    return await service.list_modifiers(include_deleted=include_deleted, is_available=is_available)

@router.get("/{modifier_id}", response_model=ModifierResponse)
async def get_modifier(
    modifier_id: int,
    service: ModifierService = Depends(get_modifier_service)
):
    """Consulta um adicional pelo ID."""
    return await service.get_modifier(modifier_id)

@router.post("", response_model=ModifierResponse, status_code=status.HTTP_201_CREATED)
async def create_modifier(
    data: ModifierCreate,
    service: ModifierService = Depends(get_modifier_service)
):
    """Cadastra um novo adicional."""
    return await service.create_modifier(data)

@router.put("/{modifier_id}", response_model=ModifierResponse)
async def update_modifier(
    modifier_id: int,
    data: ModifierUpdate,
    service: ModifierService = Depends(get_modifier_service)
):
    """Atualiza dados de um adicional."""
    return await service.update_modifier(modifier_id, data)

@router.patch("/{modifier_id}/availability", response_model=ModifierResponse)
async def toggle_modifier_availability(
    modifier_id: int,
    data: ModifierAvailabilityUpdate,
    service: ModifierService = Depends(get_modifier_service)
):
    """Alterna rapidamente a disponibilidade do adicional."""
    return await service.update_availability(modifier_id, data)

@router.delete("/{modifier_id}", response_model=ModifierResponse)
async def deactivate_modifier(
    modifier_id: int,
    service: ModifierService = Depends(get_modifier_service)
):
    """Desativa o adicional sem exclusão física."""
    return await service.deactivate_modifier(modifier_id)
