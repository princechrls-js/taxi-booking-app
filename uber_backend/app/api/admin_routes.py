from fastapi import APIRouter, Depends, Query
from app.services.admin_service import AdminService
from app.core.deps import get_current_user
from app.core.exceptions import UnauthorizedException
from typing import Dict, Any, List

router = APIRouter()

def require_admin(current_user=Depends(get_current_user)):
    # Assuming roles are predefined and "admin" is the admin role. 
    # If the system doesn't have an admin role natively yet, we temporarily allow 'driver' or 'rider' for testing, 
    # but strictly it should be 'admin'. Let's enforce 'admin' and the user can manually update their role in DB.
    if current_user.get("role") != "admin":
        raise UnauthorizedException("Admin access required")
    return current_user

@router.get("/stats", response_model=Dict[str, Any])
def get_platform_stats(admin_user=Depends(require_admin)):
    return AdminService.get_platform_stats()

@router.get("/rides/active", response_model=List[Dict[str, Any]])
def get_active_rides(admin_user=Depends(require_admin)):
    return AdminService.get_active_rides()

@router.patch("/users/{user_id}/status", response_model=Dict[str, Any])
def toggle_user_status(user_id: str, is_active: bool = Query(..., description="Set true to activate, false to block"), admin_user=Depends(require_admin)):
    return AdminService.toggle_user_status(user_id, is_active)
