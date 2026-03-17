from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from app.core.security import verify_token
from app.repositories.user_repository import UserRepository

class AuthMiddleware(BaseHTTPMiddleware):
    # Exact paths that don't require authentication
    OPEN_EXACT_PATHS = {
        "/",
        "/health",
        "/api/v1/auth/login",
        "/api/v1/auth/signup",
    }

    # Path prefixes that don't require authentication
    OPEN_PREFIX_PATHS = [
        "/docs",
        "/redoc",
        "/openapi.json",
        "/ws",
    ]

    async def dispatch(self, request: Request, call_next):
        # Always allow OPTIONS (preflight) requests to pass through
        if request.method == "OPTIONS":
            return await call_next(request)

        path = request.url.path

        # Check exact match first
        if path in self.OPEN_EXACT_PATHS:
            return await call_next(request)

        # Check prefix match for docs/redoc/ws/openapi
        if any(path.startswith(prefix) for prefix in self.OPEN_PREFIX_PATHS):
            return await call_next(request)

        auth_header = request.headers.get("Authorization")
        if not auth_header or not auth_header.startswith("Bearer "):
            return JSONResponse(status_code=401, content={"detail": "Missing or invalid token"})

        token = auth_header.split(" ")[1]
        decoded = verify_token(token)

        if not decoded or "sub" not in decoded:
            return JSONResponse(status_code=401, content={"detail": "Invalid or expired token"})
            
        # Attach user to request state
        user_id = decoded["sub"]
        
        # Verify user exists
        user = UserRepository.get_user_by_id(user_id)
        if not user:
            return JSONResponse(status_code=401, content={"detail": "User not found"})
        
        request.state.user = user

        return await call_next(request)

