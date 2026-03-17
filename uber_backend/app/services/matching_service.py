from app.database.redis_client import redis_client
from app.utils.logger import logger
from typing import List

class MatchingService:
    @staticmethod
    async def find_nearby_drivers(lat: float, lon: float, radius_km: float = 5.0) -> List[str]:
        """
        Query Redis for drivers within a certain radius using GEORADIUS.
        Returns a list of driver_ids.
        """
        try:
            # redis georadius returns a list of members (driver_ids)
            # member = driver_id
            nearby_drivers = await redis_client.geosearch(
                "driver_locations",
                longitude=lon,
                latitude=lat,
                radius=radius_km,
                unit="km",
                sort="ASC" # closest first
            )
            return nearby_drivers
        except Exception as e:
            logger.error(f"Error finding nearby drivers: {str(e)}")
            return []
