from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum

class RideStatus(str, Enum):
    REQUESTED = "requested"
    SEARCHING_DRIVER = "searching_driver"
    DRIVER_ASSIGNED = "driver_assigned"
    DRIVER_ARRIVING = "driver_arriving"
    RIDE_STARTED = "ride_started"
    RIDE_COMPLETED = "ride_completed"
    CANCELLED = "cancelled"

class LocationSchema(BaseModel):
    latitude: float
    longitude: float
    address: str

class RideRequest(BaseModel):
    pickup_location: LocationSchema
    dropoff_location: LocationSchema

class RideCompleteRequest(BaseModel):
    actual_dropoff_location: LocationSchema
    actual_fare: float
    
class RideEstimatedFare(BaseModel):
    estimated_fare: float
    distance_km: float
    duration_mins: float
    geometry: Optional[str] = None

class RideResponse(BaseModel):
    id: str
    rider_id: str
    driver_id: Optional[str] = None
    status: RideStatus
    pickup: LocationSchema
    dropoff: LocationSchema
    estimated_fare: float
    actual_fare: Optional[float] = None
    ride_otp: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class DriverEarningsResponse(BaseModel):
    today_earnings: float
    today_rides: int
    week_earnings: float
    week_rides: int
    week_distance_km: float
    online_hours: str
