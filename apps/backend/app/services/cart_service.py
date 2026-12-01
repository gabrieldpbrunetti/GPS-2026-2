from decimal import Decimal
from fastapi import HTTPException, status
from apps.backend.app.repositories.product_repository import ProductRepository
from apps.backend.app.repositories.modifier_repository import ModifierRepository
from apps.backend.app.schemas.cart_schema import (
    CartPreviewRequest,
    CartPreviewResponse,
    CartItemPreviewResponse,
)

class CartService:
    def __init__(self, product_repo: ProductRepository, modifier_repo: ModifierRepository):
        self.product_repo = product_repo
        self.modifier_repo = modifier_repo

    async def preview_cart(self, data: CartPreviewRequest) -> CartPreviewResponse:
        """Valida disponibilidade de produtos/adicionais e calcula subtotais e total."""
        preview_items: list[CartItemPreviewResponse] = []
        total_amount = Decimal("0.00")
        total_items = 0

        for item in data.items:
            product = await self.product_repo.get_by_id(item.product_id, include_deleted=False)
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Produto ID {item.product_id} não encontrado."
                )
            if not product.is_available:
                raise HTTPException(
                    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                    detail=f"Produto '{product.name}' está indisponível no momento."
                )

            allowed_mod_ids = {m.id for m in (product.modifiers or []) if not m.is_deleted}
            modifiers_total = Decimal("0.00")
            modifier_names: list[str] = []

            if item.modifier_ids:
                unique_mod_ids = list(dict.fromkeys(item.modifier_ids))
                mods = await self.modifier_repo.get_by_ids(unique_mod_ids, include_deleted=False)
                mods_by_id = {m.id: m for m in mods}
                for mid in unique_mod_ids:
                    mod = mods_by_id.get(mid)
                    if not mod or mid not in allowed_mod_ids:
                        raise HTTPException(
                            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                            detail=f"Adicional ID {mid} não é válido para o produto '{product.name}'."
                        )
                    if not mod.is_available:
                        raise HTTPException(
                            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                            detail=f"Adicional '{mod.name}' está esgotado no momento."
                        )
                    modifiers_total += Decimal(str(mod.price))
                    modifier_names.append(mod.name)

            unit_price = Decimal(str(product.base_price)) + modifiers_total
            subtotal = unit_price * item.quantity
            total_amount += subtotal
            total_items += item.quantity

            preview_items.append(
                CartItemPreviewResponse(
                    product_id=product.id,
                    product_name=product.name,
                    quantity=item.quantity,
                    base_price=Decimal(str(product.base_price)),
                    modifiers_total=modifiers_total,
                    unit_price=unit_price,
                    subtotal=subtotal,
                    modifier_names=modifier_names,
                    controlled_notes=item.controlled_notes,
                )
            )

        return CartPreviewResponse(
            items=preview_items,
            total_items=total_items,
            total_amount=total_amount,
        )
