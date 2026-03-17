from app.utils.geo_utils import get_route_details
from app.utils.fare_calculator import calculate_estimated_fare

class PricingService:
    @staticmethod
    def estimate_fare(pickup_lat: float, pickup_lon: float, dropoff_lat: float, dropoff_lon: float) -> dict:
        route = get_route_details(pickup_lat, pickup_lon, dropoff_lat, dropoff_lon)
        geometry = None
        if not route:
            # Fallback estimation values if routing fails
            distance_km = 5.0
            duration_mins = 15.0
        else:
            distance_km = route.get("distance_km", 5.0)
            duration_mins = route.get("duration_mins", 15.0)
            geometry = route.get("geometry")

        estimated_fare_value = calculate_estimated_fare(distance_km, duration_mins)
        
        return {
            "estimated_fare": estimated_fare_value,
            "distance_km": distance_km,
            "duration_mins": duration_mins,
            "geometry": geometry
        }
