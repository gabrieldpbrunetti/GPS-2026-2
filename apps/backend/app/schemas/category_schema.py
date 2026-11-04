from datetime import datetime
from pydantic import BaseModel, ConfigDict

class CategoryResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    icon: str | None = None
    display_order: int
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
