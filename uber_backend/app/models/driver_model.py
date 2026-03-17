from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DriverModel(BaseModel):
    id: str
    user_id: str
    license_number: str
    is_online: bool = False
    is_available: bool = False
    rating: float = 5.0
    created_at: Optional[datetime] = None

class VehicleModel(BaseModel):
    id: str
    driver_id: str
    make: str
    model: str
    year: int
    license_plate: str
    color: str
