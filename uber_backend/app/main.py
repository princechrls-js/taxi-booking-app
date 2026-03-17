from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.core.settings import settings
from app.utils.logger import logger

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8081",
        "http://localhost:8082",
        "http://localhost:8083",
        "http://127.0.0.1:8081",
        "http://127.0.0.1:8082",
        "http://127.0.0.1:8083"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.middleware.auth_middleware import AuthMiddleware
from app.middleware.rate_limit_middleware import RateLimitMiddleware

app.add_middleware(AuthMiddleware)
app.add_middleware(RateLimitMiddleware)

# Import routes
from app.api import auth_routes, rider_routes, driver_routes, ride_routes, payment_routes, websocket_routes, admin_routes

# Include routers
app.include_router(auth_routes.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(rider_routes.router, prefix=f"{settings.API_V1_STR}/rider", tags=["rider"])
app.include_router(driver_routes.router, prefix=f"{settings.API_V1_STR}/driver", tags=["driver"])
app.include_router(ride_routes.router, prefix=f"{settings.API_V1_STR}/ride", tags=["ride"])
app.include_router(payment_routes.router, prefix=f"{settings.API_V1_STR}/payment", tags=["payment"])
app.include_router(admin_routes.router, prefix=f"{settings.API_V1_STR}/admin", tags=["admin"])
app.include_router(websocket_routes.router, tags=["realtime"])

@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info(f"Incoming request: {request.method} {request.url}")
    try:
        response = await call_next(request)
        logger.info(f"Outgoing response status: {response.status_code}")
        return response
    except Exception as e:
        import traceback
        logger.error(f"UNHANDLED INTERNAL EXCEPTION: {str(e)}")
        traceback.print_exc()
        raise e

@app.get("/")
def read_root():
    return {"message": "Welcome to the Uber Clone API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
