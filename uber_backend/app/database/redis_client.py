import redis.asyncio as redis
from app.core.settings import settings
import json
import logging

logger = logging.getLogger(__name__)

# Initialize the async Redis client using the URL from .env
try:
    redis_client = redis.from_url(settings.REDIS_URL, decode_responses=True)
except Exception as e:
    logger.error(f"Failed to initialize Redis client: {e}")
    redis_client = None

async def get_redis_client():
    if redis_client is None:
        raise RuntimeError("Redis client is not initialized")
    return redis_client
