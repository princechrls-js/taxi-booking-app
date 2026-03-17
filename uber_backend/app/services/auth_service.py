from app.repositories.user_repository import UserRepository
from app.schemas.user_schema import UserCreate, UserLogin, UserResponse, TokenResponse
from app.core.security import create_access_token
from app.database.supabase_client import supabase
from app.core.exceptions import BadRequestException, UnauthorizedException
from app.utils.logger import logger


class AuthService:

    @staticmethod
    def signup_user(user_data: UserCreate, role: str = "rider") -> UserResponse:
        # Check if user already exists in local DB
        existing = UserRepository.get_user_by_email(user_data.email)
        if existing:
            raise BadRequestException("User with this email already exists")

        auth_user_id = None

        try:
            # Create user in Supabase Auth
            auth_response = supabase.auth.sign_up({
                "email": user_data.email,
                "password": user_data.password
            })

            if not auth_response.user:
                raise BadRequestException("Signup failed")

            auth_user_id = auth_response.user.id

        except Exception as e:
            error_msg = str(e)
            # If user already exists in Supabase Auth but not in local DB,
            # try to sign in to recover the auth user ID
            if "User already registered" in error_msg:
                try:
                    login_response = supabase.auth.sign_in_with_password({
                        "email": user_data.email,
                        "password": user_data.password
                    })
                    if login_response.user:
                        auth_user_id = login_response.user.id
                        logger.info(f"Recovered existing Supabase Auth user: {auth_user_id}")
                    else:
                        raise BadRequestException("User exists in auth but credentials don't match. Try logging in instead.")
                except Exception:
                    raise BadRequestException("User exists in auth but credentials don't match. Try logging in instead.")
            else:
                raise BadRequestException(f"Signup error: {error_msg}")

        # Create user profile in local DB
        user_profile = {
            "id": auth_user_id,
            "email": user_data.email,
            "first_name": user_data.first_name,
            "last_name": user_data.last_name,
            "phone_number": user_data.phone_number,
            "role": role
        }

        try:
            created_user = UserRepository.create_user(user_profile)
        except Exception as e:
            # Rollback: delete the Supabase Auth user if profile creation fails
            try:
                supabase.auth.admin.delete_user(auth_user_id)
                logger.info(f"Rolled back Supabase Auth user: {auth_user_id}")
            except Exception as rollback_err:
                logger.error(f"Failed to rollback Supabase Auth user: {rollback_err}")
            raise BadRequestException(f"Failed to create user profile: {str(e)}")

        return UserResponse(**created_user)

    @staticmethod
    def login_user(login_data: UserLogin) -> TokenResponse:
        try:
            # Authenticate with Supabase
            auth_response = supabase.auth.sign_in_with_password({
                "email": login_data.email,
                "password": login_data.password
            })

            if not auth_response.user:
                raise UnauthorizedException("Invalid credentials")

        except Exception as e:
            raise UnauthorizedException(f"Login failed: {str(e)}")

        # Fetch user profile
        user_profile = UserRepository.get_user_by_id(auth_response.user.id)

        if not user_profile:
            raise UnauthorizedException("User profile not found")

        # Create JWT token
        access_token = create_access_token(subject=user_profile["id"])

        return TokenResponse(
            access_token=access_token,
            user=UserResponse(**user_profile)
        )