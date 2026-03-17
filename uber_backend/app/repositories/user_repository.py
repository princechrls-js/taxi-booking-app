from app.database.supabase_client import supabase
from typing import Optional, Dict

class UserRepository:
    @staticmethod
    def get_user_by_email(email: str) -> Optional[Dict]:
        response = supabase.table("users").select("*").eq("email", email).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def get_user_by_id(user_id: str) -> Optional[Dict]:
        response = supabase.table("users").select("*").eq("id", user_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def create_user(user_data: Dict) -> Dict:
        response = supabase.table("users").insert(user_data).execute()
        return response.data[0]

    @staticmethod
    def update_user_push_token(user_id: str, push_token: str) -> Dict:
        response = supabase.table("users").update({"push_token": push_token}).eq("id", user_id).execute()
        return response.data[0] if response.data else None
