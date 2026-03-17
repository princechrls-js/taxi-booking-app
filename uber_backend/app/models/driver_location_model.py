from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DriverLocationModel(BaseModel):
    id: Optional[str] = None
    driver_id: str
    latitude: float
    longitude: float
    created_at: Optional[datetime] = None
