"""FastAPI dependencies for authentication, role checks, and CSRF origin checks."""

from fastapi import Depends, HTTPException, Request, status
from jwt.exceptions import PyJWTError
from sqlalchemy.orm import Session

from .config import settings
from .database import get_db
from .models import User
from .security import decode_access_token


def verify_csrf_origin(request: Request) -> None:
    """Protect state-changing cookie requests from cross-site form/fetch attacks.

    If a browser sends an Origin header on a mutating method (POST/PUT/PATCH/DELETE),
    verify it matches our trusted frontend origin.
    """
    if request.method in {"POST", "PUT", "PATCH", "DELETE"}:
        origin = request.headers.get("origin")
        trusted = {settings.frontend_origin, *settings.allowed_origins}
        if origin and origin not in trusted:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cross-site request blocked: untrusted origin.",
            )


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:
    """Read JWT from the HTTP-only cookie and return the authenticated DB user."""
    token = request.cookies.get(settings.cookie_name)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in.",
        )

    try:
        payload = decode_access_token(token)
        user_id = int(payload.get("sub", ""))
    except (PyJWTError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session. Please log in again.",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account not found.",
        )

    return user


def require_customer(current_user: User = Depends(get_current_user)) -> User:
    """Allow only authenticated users whose database role is 'customer'."""
    if current_user.role != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Customer access only.",
        )
    return current_user


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    """Allow only authenticated users whose database role is 'admin'."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )
    return current_user
