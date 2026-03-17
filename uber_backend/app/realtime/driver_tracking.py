from app.database.redis_client import redis_client
from app.realtime.websocket_manager import manager
from app.utils.logger import logger
import asyncio
import json

async def subscribe_driver_notifications(driver_id: str, user_id: str):
    """
    Background Kafka/Redis task per active WebSocket to listen 
    for driver-specific notifications (like new rides).
    The channel uses driver_id, but the websocket manager uses user_id.
    """
    channel_name = f"driver_{driver_id}_notifications"
    pubsub = redis_client.pubsub()
    await pubsub.subscribe(channel_name)
    
    try:
        async for message in pubsub.listen():
            if message['type'] == 'message':
                data = message['data']
                if isinstance(data, bytes):
                    data = data.decode('utf-8')
                await manager.send_personal_message(data, user_id)
    except asyncio.CancelledError:
        logger.info(f"Driver {driver_id} notification listener cancelled")
    finally:
        await pubsub.unsubscribe(channel_name)
