from fastapi import APIRouter, Depends, HTTPException
from app.schemas.user_schema import UserCreate, UserLogin, UserResponse, TokenResponse, PushTokenUpdate
from app.services.auth_service import AuthService
from app.repositories.user_repository import UserRepository
from app.core.deps import get_current_user
from app.utils.logger import logger
router = APIRouter()

@router.post("/signup", response_model=UserResponse)
def signup(user_data: UserCreate):
    return AuthService.signup_user(user_data, role=user_data.role)

@router.post("/login", response_model=TokenResponse)
def login(login_data: UserLogin):
    return AuthService.login_user(login_data)

@router.put("/push-token")
def update_push_token(token_data: PushTokenUpdate, current_user=Depends(get_current_user)):
    try:
        UserRepository.update_user_push_token(current_user["id"], token_data.push_token)
        return {"message": "Push token updated successfully"}
    except Exception as e:
        logger.error(f"Failed to update push token: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update push token. Ensure 'push_token' column exists in users table. Error: {str(e)}")
