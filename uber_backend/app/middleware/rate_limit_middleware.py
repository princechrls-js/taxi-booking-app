from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
from app.database.redis_client import redis_client
import time

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # Allow generic routes without limiting, or apply specific keys
        client_ip = request.client.host if request.client else "unknown"
        path = request.url.path

        # Exclude high-frequency internal endpoints from strict rate limiting
        if path.startswith("/api/v1/driver/location"):
            return await call_next(request)

        # Simple window rate limit: 100 requests per minute per IP
        limit = 100
        window = 60

        key = f"rate_limit:{client_ip}:{path}"
        
        try:
            current_count = await redis_client.get(key)
            if current_count and int(current_count) > limit:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Rate limit exceeded. Try again later."}
                )

            # Pipeline to increment and set expiry atomic
            pipe = redis_client.pipeline()
            pipe.incr(key)
            # Only set expiry on first request
            if not current_count:
                pipe.expire(key, window)
            await pipe.execute()
        except Exception:
            # If Redis fails, we can either block or let it pass. We'll let it pass to avoid outage.
            pass

        return await call_next(request)
