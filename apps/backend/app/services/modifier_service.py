from decimal import Decimal
from fastapi import HTTPException, status
from apps.backend.app.models.modifier import Modifier
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.schemas.modifier_schema import (
    ModifierCreate,
    ModifierUpdate,
    ModifierAvailabilityUpdate,
)

class ModifierService:
    def __init__(self, modifier_repo: ModifierRepository):
        self.modifier_repo = modifier_repo

    async def list_modifiers(
        self,
        include_deleted: bool = False,
        is_available: bool | None = None
    ) -> list[Modifier]:
        return await self.modifier_repo.list_all(
            include_deleted=include_deleted,
            is_available=is_available
        )

    async def get_modifier(self, modifier_id: int, include_deleted: bool = False) -> Modifier:
        modifier = await self.modifier_repo.get_by_id(modifier_id, include_deleted=include_deleted)
        if not modifier:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Adicional com ID {modifier_id} não encontrado."
            )
        return modifier

    async def create_modifier(self, data: ModifierCreate) -> Modifier:
        if data.price < Decimal("0.00"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="O preço do adicional não pode ser negativo."
            )
        modifier = Modifier(
            name=data.name,
            group_name=data.group_name,
            price=data.price,
            is_available=data.is_available,
            is_deleted=False,
        )
        return await self.modifier_repo.create(modifier)

    async def update_modifier(self, modifier_id: int, data: ModifierUpdate) -> Modifier:
        modifier = await self.get_modifier(modifier_id, include_deleted=False)
        if data.price is not None and data.price < Decimal("0.00"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="O preço do adicional não pode ser negativo."
            )
        if data.name is not None:
            modifier.name = data.name
        if data.group_name is not None:
            modifier.group_name = data.group_name
        if data.price is not None:
            modifier.price = data.price
        if data.is_available is not None:
            modifier.is_available = data.is_available
        return await self.modifier_repo.update(modifier)

    async def update_availability(self, modifier_id: int, data: ModifierAvailabilityUpdate) -> Modifier:
        modifier = await self.get_modifier(modifier_id, include_deleted=False)
        modifier.is_available = data.is_available
        return await self.modifier_repo.update(modifier)

    async def deactivate_modifier(self, modifier_id: int) -> Modifier:
        modifier = await self.get_modifier(modifier_id, include_deleted=False)
        return await self.modifier_repo.soft_delete(modifier)
