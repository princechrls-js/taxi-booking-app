from app.database.redis_client import redis_client
from app.realtime.websocket_manager import manager
from app.utils.logger import logger
import asyncio
import json

async def subscribe_rider_notifications(rider_id: str):
    """
    Background listener for rider notifications, mainly ride status changes
    (driver assigned, arriving, started, completed).
    """
    channel_name = f"rider_{rider_id}_notifications"
    pubsub = redis_client.pubsub()
    await pubsub.subscribe(channel_name)
    
    try:
        async for message in pubsub.listen():
            if message['type'] == 'message':
                data = message['data']
                if isinstance(data, bytes):
                    data = data.decode('utf-8')
                await manager.send_personal_message(data, rider_id)
    except asyncio.CancelledError:
        logger.info(f"Rider {rider_id} tracking listener cancelled")
    finally:
        await pubsub.unsubscribe(channel_name)
