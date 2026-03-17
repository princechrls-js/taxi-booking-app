from app.database.supabase_client import supabase
from typing import Optional, Dict, List

class PaymentRepository:
    @staticmethod
    def create_payment(payment_data: Dict) -> Dict:
        response = supabase.table("payments").insert(payment_data).execute()
        return response.data[0]

    @staticmethod
    def get_payment_by_id(payment_id: str) -> Optional[Dict]:
        response = supabase.table("payments").select("*").eq("id", payment_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def update_payment_status(payment_id: str, status: str) -> Optional[Dict]:
        response = supabase.table("payments").update({"status": status}).eq("id", payment_id).execute()
        return response.data[0] if response.data else None

    @staticmethod
    def get_payments_by_ride_id(ride_id: str) -> List[Dict]:
        response = supabase.table("payments").select("*").eq("ride_id", ride_id).execute()
        return response.data

    @staticmethod
    def get_payments_by_stripe_intent(stripe_payment_intent_id: str) -> List[Dict]:
        response = supabase.table("payments").select("*").eq("stripe_payment_intent_id", stripe_payment_intent_id).execute()
        return response.data
