from app.database.redis_client import redis_client
from app.repositories.user_repository import UserRepository
from exponent_server_sdk import (
    DeviceNotRegisteredError,
    PushClient,
    PushMessage,
    PushServerError,
    PushTicketError,
)
from requests.exceptions import HTTPError
import json

class NotificationService:
    @staticmethod
    async def notify_driver_new_ride(driver_id: str, ride_data: dict):
        """
        Publish a reliable message to a Redis Pub/Sub channel or Stream
        for a specific driver.
        Using Redis Pub/Sub here for real-time WebSocket pickup.
        """
        channel = f"driver_{driver_id}_notifications"
        message = {
            "type": "NEW_RIDE_REQUEST",
            "data": ride_data
        }
        await redis_client.publish(channel, json.dumps(message, default=str))

        # Also send a push notification if the driver has a push token
        try:
            user = UserRepository.get_user_by_id(driver_id)
            if user and user.get("push_token"):
                NotificationService.send_push_message(
                    user["push_token"],
                    "New Ride Request!",
                    "A new ride request is available nearby."
                )
        except Exception as e:
            print(f"Failed to send push notification to driver {driver_id}: {e}")

    @staticmethod
    async def notify_rider_ride_status(rider_id: str, status: str, ride_data: dict):
        """
        Notify rider about ride status changes (driver assigned, arriving, etc.)
        """
        channel = f"rider_{rider_id}_notifications"
        message = {
            "type": "RIDE_STATUS_UPDATE",
            "status": status,
            "data": ride_data
        }
        await redis_client.publish(channel, json.dumps(message, default=str))

        try:
            user = UserRepository.get_user_by_id(rider_id)
            if user and user.get("push_token"):
                title = "Ride Update"
                body = f"Your ride status has updated to: {status}"
                if status == "driver_assigned":
                    body = "A driver has been assigned to your ride!"
                elif status == "ride_started":
                    body = "Your ride has started!"
                elif status == "ride_completed":
                    body = "Your ride has been completed."

                NotificationService.send_push_message(
                    user["push_token"],
                    title,
                    body
                )
        except Exception as e:
            print(f"Failed to send push notification to rider {rider_id}: {e}")

    @staticmethod
    def send_push_message(token: str, title: str, message: str, extra=None):
        try:
            response = PushClient().publish(
                PushMessage(to=token, title=title, body=message, data=extra)
            )
        except PushServerError as exc:
            # Encountered some likely formatting/validation error.
            print(f"PushServerError: {exc}")
        except (ConnectionError, HTTPError) as exc:
            # Encountered some Connection or HTTP error - retry a few times in
            # production.
            print(f"Connection error: {exc}")

        try:
            # We got a response back, but we don't know whether it's an error yet.
            # This call raises errors so we can handle them with normal exception
            # flows.
            if 'response' in locals() and hasattr(response, 'validate_response'):
                response.validate_response()
        except DeviceNotRegisteredError:
            # Mark the push token as inactive in your DB, etc.
            pass
        except PushTicketError as exc:
            # Encountered some other per-notification error.
            print(f"PushTicketError: {exc}")

