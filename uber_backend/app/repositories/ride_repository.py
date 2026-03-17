from app.database.supabase_client import supabase
from typing import Optional, Dict, List

class RideRepository:
    @staticmethod
    def create_ride(ride_data: Dict) -> Dict:
        response = supabase.table("rides").insert(ride_data).execute()
        return response.data[0]

    @staticmethod
    def get_ride_by_id(ride_id: str) -> Optional[Dict]:
        response = supabase.table("rides").select("*").eq("id", ride_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def update_ride_status(ride_id: str, status: str, driver_id: Optional[str] = None) -> Optional[Dict]:
        update_data = {"status": status}
        if driver_id:
            update_data["driver_id"] = driver_id
            
        response = supabase.table("rides").update(update_data).eq("id", ride_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def update_ride(ride_id: str, update_data: Dict) -> Optional[Dict]:
        response = supabase.table("rides").update(update_data).eq("id", ride_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def get_rider_history(rider_id: str) -> List[Dict]:
        response = supabase.table("rides").select("*").eq("rider_id", rider_id).order("created_at", desc=True).execute()
        return response.data

    @staticmethod
    def get_driver_rides(driver_id: str) -> List[Dict]:
        response = supabase.table("rides").select("*").eq("driver_id", driver_id).order("created_at", desc=True).execute()
        return response.data
