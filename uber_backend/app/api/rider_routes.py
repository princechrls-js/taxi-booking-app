from fastapi import APIRouter, Depends, Request
from app.services.rider_service import RiderService
from app.core.deps import get_current_user

router = APIRouter()


@router.get("/history")
def get_ride_history(current_user=Depends(get_current_user)):
    return RiderService.get_ride_history(current_user["id"])
