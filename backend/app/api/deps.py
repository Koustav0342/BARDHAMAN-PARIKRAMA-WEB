from fastapi import Cookie, Header, HTTPException, status
from app.services.security import verify_session_token


def require_admin(
    authorization: str | None = Header(default=None),
    admin_session: str | None = Cookie(default=None),
) -> dict:
    token = None
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization.split(" ", 1)[1].strip()
    elif admin_session:
        token = admin_session

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Admin authentication required.",
        )
    payload = verify_session_token(token)
    if not payload or payload.get("role") not in ("superadmin", "admin", "editor"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired admin session.",
        )
    return payload
