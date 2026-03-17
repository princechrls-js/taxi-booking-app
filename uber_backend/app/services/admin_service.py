from app.database.supabase_client import supabase
from app.core.exceptions import NotFoundException, BadRequestException
import datetime

class AdminService:
    @staticmethod
    def get_platform_stats():
        # Get total users
        users_resp = supabase.table("users").select("id", count="exact").execute()
        total_users = users_resp.count if hasattr(users_resp, 'count') else 0

        # Get total rides
        rides_resp = supabase.table("rides").select("id", count="exact").execute()
        total_rides = rides_resp.count if hasattr(rides_resp, 'count') else 0

        # Get active rides (status in requested, accepted, in_progress)
        active_rides_resp = supabase.table("rides").select("id", count="exact").in_("status", ["requested", "accepted", "in_progress"]).execute()
        active_rides = active_rides_resp.count if hasattr(active_rides_resp, 'count') else 0

        # Get total revenue (sum of amounts in payments where status is completed)
        # Supabase Python client does not have direct sum aggregation yet, fetch amounts
        payments = supabase.table("payments").select("amount").eq("status", "completed").execute()
        total_revenue = sum(p.get("amount", 0) for p in payments.data) if payments.data else 0

        return {
            "total_users": total_users,
            "total_rides": total_rides,
            "active_rides": active_rides,
            "total_revenue": total_revenue
        }

    @staticmethod
    def get_active_rides():
        # Fetch detailed active rides
        rides = supabase.table("rides").select("*").in_("status", ["requested", "accepted", "in_progress"]).order("created_at", desc=True).execute()
        return rides.data

    @staticmethod
    def toggle_user_status(user_id: str, is_active: bool):
        # Update user status
        user_resp = supabase.table("users").update({"is_active": is_active}).eq("id", user_id).execute()
        if not user_resp.data:
            raise NotFoundException("User not found")
        return user_resp.data[0]
