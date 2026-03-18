from supabase import create_client, Client
from config import settings

_supabase: Client | None = None


def get_supabase() -> Client:
    global _supabase
    if _supabase is None:
        _supabase = create_client(
            settings.supabase_url,
            settings.supabase_anon_key,
        )
    return _supabase


def get_supabase_admin() -> Client:
    """Use service role for server-side operations (ingest, admin)."""
    return create_client(
        settings.supabase_url,
        settings.supabase_service_role_key,
    )
