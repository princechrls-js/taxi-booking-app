from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, Query
from app.realtime.websocket_manager import manager
from app.core.security import verify_token
from app.repositories.user_repository import UserRepository
import asyncio
from app.realtime.driver_tracking import subscribe_driver_notifications
from app.realtime.ride_events import subscribe_rider_notifications
from app.utils.logger import logger

router = APIRouter()

async def get_user_from_token(token: str):
    decoded = verify_token(token)
    if not decoded or "sub" not in decoded:
        return None
    user = UserRepository.get_user_by_id(decoded["sub"])
    return user

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str = Query(...)):
    user = await get_user_from_token(token)
    if not user:
        await websocket.close(code=1008, reason="Invalid token")
        return

    user_id = user["id"]
    role = user["role"]
    
    await manager.connect(websocket, user_id)
    
    # Start role-specific async notification listener
    listener_task = None
    if role == "driver":
        from app.repositories.driver_repository import DriverRepository
        driver = DriverRepository.get_driver_by_user_id(user_id)
        if driver:
            listener_task = asyncio.create_task(subscribe_driver_notifications(driver["id"], user_id))
        else:
            logger.warning(f"WebSocket connected for driver user {user_id} but no driver profile found.")
    elif role == "rider":
        listener_task = asyncio.create_task(subscribe_rider_notifications(user_id))
        
    try:
        while True:
            # We don't expect many incoming messages here, mostly they send via HTTP.
            # But we must hold the connection open.
            data = await websocket.receive_text()
            # Can handle incoming ping/pong or small updates
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
        if listener_task:
            listener_task.cancel()
    except Exception as e:
        logger.error(f"WebSocket error for {user_id}: {e}")
        manager.disconnect(websocket, user_id)
        if listener_task:
            listener_task.cancel()
