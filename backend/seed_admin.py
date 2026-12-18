"""Idempotent script to seed the initial administrator account from backend/.env."""

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import User
from app.security import hash_password


def seed_admin() -> None:
    """Create the initial admin user if it does not already exist."""
    if not settings.admin_email or not settings.admin_password:
        raise RuntimeError(
            "ADMIN_EMAIL and ADMIN_PASSWORD must be configured in backend/.env before running seed_admin.py."
        )

    if "replace_with" in settings.admin_password or len(settings.admin_password) < 8:
        raise RuntimeError(
            "Please set a strong ADMIN_PASSWORD (at least 8 characters) in backend/.env."
        )

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        normalized_email = settings.admin_email.strip().lower()
        existing_user = db.query(User).filter(User.email == normalized_email).first()

        if existing_user:
            if existing_user.role == "admin":
                print(f"Admin account '{normalized_email}' already exists. Skipping.")
                return
            raise RuntimeError(
                f"A non-admin user already exists with email '{normalized_email}'."
            )

        admin_user = User(
            full_name=settings.admin_full_name.strip() or "Foodie Express Admin",
            email=normalized_email,
            password_hash=hash_password(settings.admin_password),
            role="admin",
        )
        db.add(admin_user)
        db.commit()
        print(f"Created initial admin account: {normalized_email}")
    finally:
        db.close()


if __name__ == "__main__":
    seed_admin()
