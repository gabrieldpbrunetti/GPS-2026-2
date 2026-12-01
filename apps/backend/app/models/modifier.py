from datetime import datetime
from decimal import Decimal
from typing import List, TYPE_CHECKING
from sqlalchemy import Table, Column, Integer, ForeignKey, String, Boolean, Numeric, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from apps.backend.app.models.base import Base

if TYPE_CHECKING:
    from apps.backend.app.models.product import Product

product_modifiers = Table(
    "product_modifiers",
    Base.metadata,
    Column("product_id", Integer, ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
    Column("modifier_id", Integer, ForeignKey("modifiers.id", ondelete="CASCADE"), primary_key=True),
)

class Modifier(Base):
    __tablename__ = "modifiers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    group_name: Mapped[str] = mapped_column(String(50), nullable=False, default="Adicionais")
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False, default=Decimal("0.00"))
    is_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_deleted: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    products: Mapped[List["Product"]] = relationship(
        "Product",
        secondary=product_modifiers,
        back_populates="modifiers",
    )
