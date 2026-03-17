from app.repositories.user_repository import UserRepository
from app.repositories.ride_repository import RideRepository
from app.core.exceptions import NotFoundException

class RiderService:
    @staticmethod
    def get_ride_history(rider_id: str):
        # Verify rider
        user = UserRepository.get_user_by_id(rider_id)
        if not user or user.get("role") != "rider":
            raise NotFoundException("Rider not found")

        rides = RideRepository.get_rider_history(rider_id)
        return rides
