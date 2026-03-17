from fastapi import APIRouter, Depends, Request, Body
from app.schemas.ride_schema import RideRequest, RideResponse, RideStatus, RideCompleteRequest
from app.services.ride_service import RideService
from app.core.exceptions import UnauthorizedException
from app.repositories.driver_repository import DriverRepository
from app.core.deps import get_current_user
from pydantic import BaseModel
from typing import Optional

router = APIRouter()


from app.services.pricing_service import PricingService
from app.schemas.ride_schema import RideEstimatedFare

# ── Pydantic models for request bodies ──
class CancelBody(BaseModel):
    reason: str = ""

class OtpBody(BaseModel):
    otp: str = ""

class RateBody(BaseModel):
    rating: int = 0
    review: str = ""


@router.post("/estimate", response_model=RideEstimatedFare)
async def estimate_ride(request_data: RideRequest, current_user=Depends(get_current_user)):
    pricing = PricingService.estimate_fare(
        request_data.pickup_location.latitude,
        request_data.pickup_location.longitude,
        request_data.dropoff_location.latitude,
        request_data.dropoff_location.longitude
    )
    return pricing

@router.post("/request", response_model=RideResponse)
async def request_ride(request_data: RideRequest, current_user=Depends(get_current_user)):
    try:
        from app.utils.logger import logger
        logger.info(f"Requesting ride: {request_data.dict()}")
        return await RideService.request_ride(current_user["id"], request_data)
    except Exception as e:
        from app.utils.logger import logger
        logger.error(f"Error requesting ride: {str(e)}", exc_info=True)
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")

@router.post("/cancel/{ride_id}", response_model=RideResponse)
async def cancel_ride(ride_id: str, body: CancelBody = CancelBody(), current_user=Depends(get_current_user)):
    return await RideService.cancel_ride(current_user["id"], ride_id, body.reason)

@router.post("/accept/{ride_id}", response_model=RideResponse)
async def accept_ride(ride_id: str, current_user=Depends(get_current_user)):
    try:
        driver = DriverRepository.get_driver_by_user_id(current_user["id"])
        if not driver:
            raise UnauthorizedException("Driver profile not found")
        return await RideService.accept_ride(driver["id"], ride_id)
    except Exception as e:
        import traceback
        traceback.print_exc()
        from fastapi import HTTPException
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/arrive/{ride_id}", response_model=RideResponse)
async def arrive_ride(ride_id: str, current_user=Depends(get_current_user)):
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await RideService.update_ride_state(driver["id"], ride_id, RideStatus.DRIVER_ARRIVING)

@router.post("/start/{ride_id}", response_model=RideResponse)
async def start_ride(ride_id: str, current_user=Depends(get_current_user)):
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await RideService.update_ride_state(driver["id"], ride_id, RideStatus.RIDE_STARTED)

@router.post("/verify-otp/{ride_id}", response_model=RideResponse)
async def verify_otp(ride_id: str, body: OtpBody = OtpBody(), current_user=Depends(get_current_user)):
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await RideService.verify_otp_and_start(driver["id"], ride_id, body.otp)

@router.post("/rate/{ride_id}")
async def rate_ride(ride_id: str, body: RateBody = RateBody(), current_user=Depends(get_current_user)):
    return await RideService.rate_ride(current_user["id"], ride_id, body.rating, body.review)

@router.post("/complete/{ride_id}", response_model=RideResponse)
async def complete_ride(ride_id: str, request_data: RideCompleteRequest, current_user=Depends(get_current_user)):
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await RideService.complete_ride(driver["id"], ride_id, request_data)

@router.get("/driver/history", response_model=list[RideResponse])
async def get_driver_history_route(current_user=Depends(get_current_user)):
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await RideService.get_driver_history(driver["id"])

from app.schemas.ride_schema import DriverEarningsResponse
@router.get("/driver/earnings", response_model=DriverEarningsResponse)
async def get_driver_earnings_route(current_user=Depends(get_current_user)):
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await RideService.get_driver_earnings(driver["id"])
