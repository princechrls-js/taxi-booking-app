from fastapi import APIRouter, Depends, Request
from app.schemas.driver_schema import DriverProfileCreate, DriverResponse, DriverLocationUpdate
from app.services.driver_service import DriverService
from app.core.exceptions import UnauthorizedException
from app.repositories.ride_repository import RideRepository
from app.core.deps import get_current_user

router = APIRouter()


@router.post("/register", response_model=DriverResponse)
def register_driver(profile: DriverProfileCreate, current_user=Depends(get_current_user)):
    return DriverService.register_driver(current_user["id"], profile)

@router.post("/online", response_model=DriverResponse)
async def go_online(current_user=Depends(get_current_user)):
    # In a real app, we'd fetch driver_id from user_id first
    from app.repositories.driver_repository import DriverRepository
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await DriverService.set_online_status(driver["id"], True)

@router.post("/offline", response_model=DriverResponse)
async def go_offline(current_user=Depends(get_current_user)):
    from app.repositories.driver_repository import DriverRepository
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return await DriverService.set_online_status(driver["id"], False)

@router.post("/location")
async def update_location(location: DriverLocationUpdate, current_user=Depends(get_current_user)):
    from app.repositories.driver_repository import DriverRepository
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
        
    return await DriverService.update_location(driver["id"], location)

@router.get("/rides")
def get_driver_rides(current_user=Depends(get_current_user)):
    from app.repositories.driver_repository import DriverRepository
    driver = DriverRepository.get_driver_by_user_id(current_user["id"])
    if not driver:
        raise UnauthorizedException("Driver profile not found")
    return RideRepository.get_driver_rides(driver["id"])
