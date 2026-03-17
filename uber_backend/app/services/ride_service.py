from app.repositories.ride_repository import RideRepository
from app.schemas.ride_schema import RideRequest, RideResponse, RideStatus
from app.services.pricing_service import PricingService
from app.services.matching_service import MatchingService
from app.services.notification_service import NotificationService
from app.core.exceptions import NotFoundException, BadRequestException
import asyncio
import random

class RideService:
    @staticmethod
    async def request_ride(rider_id: str, request_data: RideRequest) -> RideResponse:
        # Calculate estimated fare
        pricing = PricingService.estimate_fare(
            request_data.pickup_location.latitude,
            request_data.pickup_location.longitude,
            request_data.dropoff_location.latitude,
            request_data.dropoff_location.longitude
        )

        # Create ride record
        ride_payload = {
            "rider_id": rider_id,
            "status": RideStatus.SEARCHING_DRIVER.value,
            "pickup_lat": request_data.pickup_location.latitude,
            "pickup_lon": request_data.pickup_location.longitude,
            "pickup_address": request_data.pickup_location.address,
            "dropoff_lat": request_data.dropoff_location.latitude,
            "dropoff_lon": request_data.dropoff_location.longitude,
            "dropoff_address": request_data.dropoff_location.address,
            "estimated_fare": pricing["estimated_fare"]
        }
        
        created_ride = RideRepository.create_ride(ride_payload)
        
        # Dispatch background task to find drivers instead of blocking response
        # In a real system, you'd use Celery or FastAPI BackgroundTasks here
        # For this prototype we can use asyncio.create_task internally to fire and forget
        asyncio.create_task(RideService._find_and_notify_drivers(created_ride, request_data))
        
        # We need to map the flat DB response to the nested Pydantic schema
        return RideService._map_db_to_schema(created_ride)

    @staticmethod
    async def _find_and_notify_drivers(ride: dict, request_data: RideRequest):
        drivers = await MatchingService.find_nearby_drivers(
            request_data.pickup_location.latitude,
            request_data.pickup_location.longitude
        )
        mapped_ride = RideService._map_db_to_schema(ride).model_dump(mode='json')
        for driver_id in drivers:
            # We notify drivers sequentially. In production, we'd add logic to 
            # wait for accept/reject before notifying the next one.
            # Here we just broadcast to the closest drivers.
            await NotificationService.notify_driver_new_ride(driver_id, mapped_ride)

    @staticmethod
    async def accept_ride(driver_id: str, ride_id: str) -> RideResponse:
        ride = RideRepository.get_ride_by_id(ride_id)
        if not ride:
            raise NotFoundException("Ride not found")
            
        if ride["status"] != RideStatus.SEARCHING_DRIVER.value:
            raise BadRequestException("Ride is no longer available")

        # Update ride status and generate OTP
        ride_otp = str(random.randint(1000, 9999))
        updated_ride = RideRepository.update_ride(
            ride_id, 
            {
                "status": RideStatus.DRIVER_ASSIGNED.value, 
                "driver_id": driver_id,
                "ride_otp": ride_otp
            }
        )

        mapped_ride = RideService._map_db_to_schema(updated_ride)
        # Notify rider (includes OTP so rider can see it)
        await NotificationService.notify_rider_ride_status(
            ride["rider_id"], 
            RideStatus.DRIVER_ASSIGNED.value, 
            mapped_ride.model_dump(mode='json')
        )
        
        return mapped_ride

    @staticmethod
    async def update_ride_state(driver_id: str, ride_id: str, new_status: RideStatus) -> RideResponse:
        ride = RideRepository.get_ride_by_id(ride_id)
        if not ride or ride["driver_id"] != driver_id:
            raise BadRequestException("Invalid ride or driver")

        updated = RideRepository.update_ride_status(ride_id, new_status.value)
        
        mapped_ride = RideService._map_db_to_schema(updated)
        await NotificationService.notify_rider_ride_status(
            ride["rider_id"], 
            new_status.value, 
            mapped_ride.model_dump(mode='json')
        )

        return mapped_ride

    @staticmethod
    async def complete_ride(driver_id: str, ride_id: str, request_data) -> RideResponse:
        ride = RideRepository.get_ride_by_id(ride_id)
        if not ride or ride["driver_id"] != driver_id:
            raise BadRequestException("Invalid ride or driver")

        update_data = {
            "status": RideStatus.RIDE_COMPLETED.value,
            "actual_fare": request_data.actual_fare,
            "dropoff_lat": request_data.actual_dropoff_location.latitude,
            "dropoff_lon": request_data.actual_dropoff_location.longitude,
            "dropoff_address": request_data.actual_dropoff_location.address,
        }
        updated = RideRepository.update_ride(ride_id, update_data)
        
        mapped_ride = RideService._map_db_to_schema(updated)
        await NotificationService.notify_rider_ride_status(
            ride["rider_id"], 
            RideStatus.RIDE_COMPLETED.value, 
            mapped_ride.model_dump(mode='json')
        )

        return mapped_ride

    @staticmethod
    async def verify_otp_and_start(driver_id: str, ride_id: str, otp: str) -> RideResponse:
        """Verify OTP entered by driver and start the ride"""
        ride = RideRepository.get_ride_by_id(ride_id)
        if not ride or ride["driver_id"] != driver_id:
            raise BadRequestException("Invalid ride or driver")
        
        stored_otp = ride.get("ride_otp", "")
        if not stored_otp or otp != stored_otp:
            raise BadRequestException("Invalid OTP. Please check with the rider.")
        
        updated = RideRepository.update_ride_status(ride_id, RideStatus.RIDE_STARTED.value)
        
        mapped_ride = RideService._map_db_to_schema(updated)
        await NotificationService.notify_rider_ride_status(
            ride["rider_id"], 
            RideStatus.RIDE_STARTED.value, 
            mapped_ride.model_dump(mode='json')
        )
        return mapped_ride

    @staticmethod
    async def rate_ride(rider_id: str, ride_id: str, rating: int, review: str = "") -> dict:
        """Submit rating for a completed ride using the ratings table"""
        ride = RideRepository.get_ride_by_id(ride_id)
        if not ride or ride["rider_id"] != rider_id:
            raise BadRequestException("Invalid ride or rider")
        if ride["status"] != RideStatus.RIDE_COMPLETED.value:
            raise BadRequestException("Can only rate completed rides")
        
        # Insert into the ratings table
        from app.database.supabase_client import supabase
        rating_data = {
            "ride_id": ride_id,
            "rider_id": rider_id,
            "driver_id": ride.get("driver_id"),
            "rating": rating,
            "comment": review,
        }
        supabase.table("ratings").insert(rating_data).execute()
        return {"message": "Rating submitted successfully", "rating": rating}
        
    @staticmethod
    async def cancel_ride(rider_id: str, ride_id: str, reason: str = "") -> RideResponse:
        ride = RideRepository.get_ride_by_id(ride_id)
        if not ride or ride["rider_id"] != rider_id:
            raise BadRequestException("Invalid ride or rider")
            
        if ride["status"] in [RideStatus.RIDE_STARTED.value, RideStatus.RIDE_COMPLETED.value]:
            raise BadRequestException("Cannot cancel ride at this stage")

        updated = RideRepository.update_ride(
            ride_id, 
            {"status": RideStatus.CANCELLED.value, "cancel_reason": reason}
        )
        
        # If driver was assigned, notify driver
        if ride.get("driver_id"):
            await NotificationService.notify_driver_new_ride(
                ride["driver_id"], 
                {"type": "RIDE_CANCELLED", "ride_id": ride_id, "reason": reason}
            )

        return RideService._map_db_to_schema(updated)

    @staticmethod
    async def get_driver_history(driver_id: str) -> list[RideResponse]:
        rides = RideRepository.get_driver_rides(driver_id)
        return [RideService._map_db_to_schema(ride) for ride in rides]

    @staticmethod
    async def get_driver_earnings(driver_id: str) -> dict:
        import datetime
        from app.schemas.ride_schema import DriverEarningsResponse

        rides = RideRepository.get_driver_rides(driver_id)
        
        now = datetime.datetime.now(datetime.timezone.utc)
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        week_start = today_start - datetime.timedelta(days=now.weekday())

        today_earnings = 0.0
        today_rides = 0
        week_earnings = 0.0
        week_rides = 0
        week_distance = 0.0

        for ride in rides:
            if ride["status"] == RideStatus.RIDE_COMPLETED.value:
                # Supabase returns ISO formats, but strings might not have timezone info. 
                # Basic parsing to handle naive and timezone aware strings
                try:
                    # Python 3.11+: datetime.fromisoformat can handle Z
                    created_at_dt = datetime.datetime.fromisoformat(ride["created_at"].replace('Z', '+00:00'))
                    if created_at_dt.tzinfo is None:
                        created_at_dt = created_at_dt.replace(tzinfo=datetime.timezone.utc)
                except ValueError:
                    # fallback
                    created_at_dt = now - datetime.timedelta(days=999)

                fare = float(ride.get("actual_fare") or 0.0)
                # Estimating distance simply based on fare. ~15₹ / km base
                dist = fare / 15.0 

                if created_at_dt >= week_start:
                    week_earnings += fare
                    week_rides += 1
                    week_distance += dist

                if created_at_dt >= today_start:
                    today_earnings += fare
                    today_rides += 1

        # Online hours is harder without state tracking. Estimating based on ride counts 
        # *average ~30 mins per ride* for placeholder purposes.
        estimated_online_hours = int((week_rides * 30) / 60)
        estimated_online_mins = (week_rides * 30) % 60
        online_str = f"{estimated_online_hours}h {estimated_online_mins}m"
        
        return {
            "today_earnings": round(today_earnings),
            "today_rides": today_rides,
            "week_earnings": round(week_earnings),
            "week_rides": week_rides,
            "week_distance_km": round(week_distance, 1),
            "online_hours": online_str
        }

    @staticmethod
    def _map_db_to_schema(db_record: dict) -> RideResponse:
        """Helper to convert flat DB dictionary to nested Pydantic schema"""
        return RideResponse(
            id=db_record["id"],
            rider_id=db_record["rider_id"],
            driver_id=db_record.get("driver_id"),
            status=RideStatus(db_record["status"]),
            pickup={
                "latitude": db_record["pickup_lat"],
                "longitude": db_record["pickup_lon"],
                "address": db_record["pickup_address"]
            },
            dropoff={
                "latitude": db_record["dropoff_lat"],
                "longitude": db_record["dropoff_lon"],
                "address": db_record["dropoff_address"]
            },
            estimated_fare=db_record["estimated_fare"],
            actual_fare=db_record.get("actual_fare"),
            ride_otp=db_record.get("ride_otp"),
            created_at=db_record["created_at"],
            updated_at=db_record["updated_at"]
        )
