"""Authentication routes: register, login, current user, and logout."""

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user, verify_csrf_origin
from ..models import User
from ..schemas import LoginRequest, RegisterRequest, UserResponse
from ..security import (
    clear_auth_cookie,
    create_access_token,
    hash_password,
    set_auth_cookie,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_csrf_origin)],
)
def register_customer(payload: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new customer account (always assigned role='customer')."""
    if (
        payload.confirm_password is not None
        and payload.password != payload.confirm_password
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password and confirm password do not match.",
        )

    normalized_email = payload.email.strip().lower()
    existing_user = db.query(User).filter(User.email == normalized_email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    # Role is strictly forced to 'customer' on the backend
    new_user = User(
        full_name=payload.full_name,
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role="customer",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(user_id=new_user.id, role=new_user.role)
    user_data = UserResponse.model_validate(new_user).model_dump(mode="json")
    response = JSONResponse(
        content=user_data, status_code=status.HTTP_201_CREATED
    )
    set_auth_cookie(response, token)
    return response


@router.post(
    "/login",
    response_model=UserResponse,
    dependencies=[Depends(verify_csrf_origin)],
)
def login_user(payload: LoginRequest, db: Session = Depends(get_db)):
    """Verify email/password with Argon2 and set an HTTP-only JWT cookie."""
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please check your credentials.",
        )

    # Verify the selected login type matches the user's real role in SQLite
    if payload.expected_role and user.role != payload.expected_role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                f"Role mismatch: this account is registered as '{user.role}', "
                f"not '{payload.expected_role}'. Please select the matching login option."
            ),
        )

    token = create_access_token(user_id=user.id, role=user.role)
    user_data = UserResponse.model_validate(user).model_dump(mode="json")
    response = JSONResponse(content=user_data, status_code=status.HTTP_200_OK)
    set_auth_cookie(response, token)
    return response


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Return the currently authenticated user's profile (no password hash)."""
    return current_user


@router.post("/logout", dependencies=[Depends(verify_csrf_origin)])
def logout_user():
    """Clear the HTTP-only authentication cookie."""
    response = JSONResponse(
        content={"message": "Logged out successfully."},
        status_code=status.HTTP_200_OK,
    )
    clear_auth_cookie(response)
    return response
