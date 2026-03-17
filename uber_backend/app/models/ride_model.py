from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class RideModel(BaseModel):
    id: str
    rider_id: str
    driver_id: Optional[str] = None
    status: str = "requested"
    pickup_lat: float
    pickup_lon: float
    pickup_address: str
    dropoff_lat: float
    dropoff_lon: float
    dropoff_address: str
    estimated_fare: float
    actual_fare: Optional[float] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
