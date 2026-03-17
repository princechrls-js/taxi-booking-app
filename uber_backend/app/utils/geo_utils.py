import math
import httpx
from app.utils.logger import logger

def calculate_haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance in kilometers between two points
    on the earth (specified in decimal degrees)
    """
    # convert decimal degrees to radians
    lon1, lat1, lon2, lat2 = map(math.radians, [lon1, lat1, lon2, lat2])

    # haversine formula
    dlon = lon2 - lon1
    dlat = lat2 - lat1
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    r = 6371 # Radius of earth in kilometers
    return c * r

def get_route_details(origin_lat: float, origin_lon: float, dest_lat: float, dest_lon: float):
    """
    Calls OSRM (Open Source Routing Machine) free API for accurate driving route details.
    Falls back to Haversine if OSRM is unreachable.
    """
    try:
        url = f"https://router.project-osrm.org/route/v1/driving/{origin_lon},{origin_lat};{dest_lon},{dest_lat}?overview=full"
        
        response = httpx.get(url, timeout=10)
        data = response.json()
        
        if data.get("code") != "Ok" or not data.get("routes"):
            logger.warning(f"OSRM returned unexpected response: {data.get('code')}")
            return _haversine_fallback(origin_lat, origin_lon, dest_lat, dest_lon)
        
        route = data["routes"][0]
        return {
            "distance_km": route["distance"] / 1000.0,
            "duration_mins": route["duration"] / 60.0,
            "geometry": route.get("geometry")
        }
    except Exception as e:
        logger.error(f"Error calling OSRM API: {e}")
        return _haversine_fallback(origin_lat, origin_lon, dest_lat, dest_lon)

def _haversine_fallback(origin_lat, origin_lon, dest_lat, dest_lon):
    """Fallback to Haversine if routing API is unavailable."""
    dist = calculate_haversine_distance(origin_lat, origin_lon, dest_lat, dest_lon)
    # Assuming average speed of 30 km/h in city
    duration = (dist / 30.0) * 60.0
    return {
        "distance_km": dist,
        "duration_mins": duration,
        "fallback": True
    }
