from app.repositories.driver_repository import DriverRepository
from app.schemas.driver_schema import DriverProfileCreate, DriverResponse, DriverLocationUpdate
from app.core.exceptions import BadRequestException, NotFoundException
from app.database.redis_client import redis_client
import json

class DriverService:
    @staticmethod
    def register_driver(user_id: str, profile_data: DriverProfileCreate) -> DriverResponse:
        # Check if driver already exists
        existing = DriverRepository.get_driver_by_user_id(user_id)
        if existing:
            raise BadRequestException("User is already registered as a driver")

        driver_payload = {
            "user_id": user_id,
            "license_number": profile_data.driver_license_number,
            "is_online": False,
            "is_available": False
        }
        
        try:
            created_driver = DriverRepository.create_driver(driver_payload)
            
            vehicle_payload = profile_data.vehicle.model_dump()
            vehicle_payload["driver_id"] = created_driver["id"]
            DriverRepository.create_vehicle(vehicle_payload)

            return DriverResponse(**created_driver)
        except Exception as e:
            print(f"ERROR IN DRIVER REGISTRATION: {e}")
            raise BadRequestException(f"Failed to register driver: {str(e)}")

    @staticmethod
    async def set_online_status(driver_id: str, is_online: bool) -> DriverResponse:
        driver = DriverRepository.get_driver_by_id(driver_id)
        if not driver:
            raise NotFoundException("Driver not found")

        # When going online, they are available. When offline, unavailable.
        updated = DriverRepository.update_driver_status(driver_id, is_online, is_online)
        
        if not is_online:
            # Remove driver from Redis geospatial index so they don't receive ride requests
            try:
                await redis_client.zrem("driver_locations", driver_id)
            except Exception as e:
                print(f"Warning: Failed to remove driver from Redis geo index: {e}")

        return DriverResponse(**updated)

    @staticmethod
    async def update_location(driver_id: str, location: DriverLocationUpdate):
        driver = DriverRepository.get_driver_by_id(driver_id)
        if not driver or not driver.get("is_online"):
            # Gracefully return instead of throwing - this prevents errors
            # during toggle transitions when location interval fires after going offline
            return {"status": "driver_offline", "message": "Location not updated - driver is offline"}

        # Store in Redis Geo set
        # redis_client.geoadd(name, longitude, latitude, member)
        await redis_client.geoadd(
            "driver_locations",
            (location.longitude, location.latitude, driver_id)
        )
        
        # Optionally, store the raw data as JSON for quick detail fetch
        data = {
            "driver_id": driver_id,
            "lat": location.latitude,
            "lon": location.longitude,
            "is_available": driver.get("is_available", False)
        }
        await redis_client.set(f"driver_info:{driver_id}", json.dumps(data))
        
        return {"status": "location updated"}
