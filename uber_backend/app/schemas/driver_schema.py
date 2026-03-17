from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime

class DriverVehicleCreate(BaseModel):
    make: str
    model: str
    year: int
    license_plate: str
    color: str

class DriverProfileCreate(BaseModel):
    driver_license_number: str
    vehicle: DriverVehicleCreate

class DriverLocationUpdate(BaseModel):
    latitude: float
    longitude: float

class DriverResponse(BaseModel):
    id: str
    user_id: str
    is_online: bool
    is_available: bool
    rating: float = 0.0
    created_at: datetime
    
    class Config:
        from_attributes = True

class DriverLocationResponse(BaseModel):
    driver_id: str
    latitude: float
    longitude: float
    updated_at: datetime
