from fastapi import Request
from app.core.exceptions import UnauthorizedException


def get_current_user(request: Request):
    """
    Shared dependency to extract the authenticated user from request state.
    The user is set by AuthMiddleware after token verification.
    """
    user = getattr(request.state, "user", None)
    if not user:
        raise UnauthorizedException("User not authenticated")
    return user
