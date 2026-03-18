from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials, OAuth2PasswordBearer

security = HTTPBearer(auto_error=False)


async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> str | None:
    """Extract user id from Supabase JWT. Returns None if no token (for public endpoints)."""
    if not credentials:
        return None
    token = credentials.credentials
    if not token:
        return None
    try:
        from supabase import create_client
        from config import settings
        client = create_client(settings.supabase_url, settings.supabase_anon_key)
        user = client.auth.get_user(token)
        if user and user.user:
            return str(user.user.id)
        return None
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )


def require_auth(user_id: str | None = Depends(get_current_user_id)) -> str:
    """Dependency that requires a valid user; use on protected routes."""
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required",
        )
    return user_id
