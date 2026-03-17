from app.database.supabase_client import supabase
from typing import Optional, Dict, List

class DriverRepository:
    @staticmethod
    def get_driver_by_user_id(user_id: str) -> Optional[Dict]:
        response = supabase.table("drivers").select("*").eq("user_id", user_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def get_driver_by_id(driver_id: str) -> Optional[Dict]:
        response = supabase.table("drivers").select("*").eq("id", driver_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def create_driver(driver_data: Dict) -> Dict:
        response = supabase.table("drivers").insert(driver_data).execute()
        return response.data[0]

    @staticmethod
    def create_vehicle(vehicle_data: Dict) -> Dict:
        response = supabase.table("vehicles").insert(vehicle_data).execute()
        return response.data[0]

    @staticmethod
    def update_driver_status(driver_id: str, is_online: bool, is_available: bool) -> Optional[Dict]:
        response = supabase.table("drivers").update(
            {"is_online": is_online, "is_available": is_available}
        ).eq("id", driver_id).execute()
        return response.data[0] if response.data else None
