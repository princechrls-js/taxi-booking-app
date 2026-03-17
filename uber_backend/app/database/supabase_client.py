from supabase import create_client, Client
from app.core.settings import settings

def get_supabase_client() -> Client:
    """
    Returns a configured Supabase client using the Service Role Key.
    This gives the backend administrative privileges, bypassing RLS.
    """
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)

# Singleton instance
supabase: Client = get_supabase_client()
