from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class TokenBody(BaseModel):
    access_token: str


@router.post("/user")
def auth_user(body: TokenBody):
    """Validate Supabase JWT and return user info. Frontend sends access_token from Supabase Auth."""
    from supabase import create_client
    from config import settings
    try:
        client = create_client(settings.supabase_url, settings.supabase_anon_key)
        user = client.auth.get_user(body.access_token)
        if user and user.user:
            return {"id": user.user.id, "email": getattr(user.user, "email", None)}
        return {"error": "Invalid token"}
    except Exception as e:
        return {"error": str(e)}
