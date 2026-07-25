"""
Couche service : contient la logique métier liée aux utilisateurs.
Les endpoints (routes) restent fins et délèguent ici.
"""
from sqlalchemy.orm import Session

from app.core.security import (
    hash_password,
    mfa_generate_secret,
    mfa_get_qr_code_url,
    mfa_verify_code,
    verify_password,
)
from app.models.user import User, UserRole
from app.schemas.user import UserCreate


def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email).first()


def get_user_by_id(db: Session, user_id: int) -> User | None:
    return db.query(User).filter(User.id == user_id).first()


def create_user(db: Session, user_in: UserCreate) -> User:
    user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=hash_password(user_in.password),
        role=user_in.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


# --- MFA ------------------------------------------------------------------

def enable_mfa(db: Session, user: User) -> dict:
    """Génère un secret TOTP et active le MFA pour cet utilisateur."""
    secret = mfa_generate_secret()
    user.mfa_secret = secret
    user.mfa_enabled = True
    db.commit()
    db.refresh(user)
    return {"secret": secret, "qr_code_url": mfa_get_qr_code_url(secret, user.email)}


def disable_mfa(db: Session, user: User) -> User:
    user.mfa_enabled = False
    user.mfa_secret = None
    db.commit()
    db.refresh(user)
    return user


def verify_user_mfa_code(user: User, code: str) -> bool:
    if not user.mfa_enabled or not user.mfa_secret:
        return False
    return mfa_verify_code(user.mfa_secret, code)


# --- Administration ---------------------------------------------------------

def list_all_users(db: Session) -> list[User]:
    return db.query(User).order_by(User.created_at.desc()).all()


def set_user_active(db: Session, user: User, is_active: bool) -> User:
    user.is_active = is_active
    db.commit()
    db.refresh(user)
    return user


def get_platform_stats(db: Session) -> dict:
    users = db.query(User).all()
    by_role: dict[str, int] = {}
    for u in users:
        role_key = u.role.value if isinstance(u.role, UserRole) else str(u.role)
        by_role[role_key] = by_role.get(role_key, 0) + 1
    return {
        "total_users": len(users),
        "by_role": by_role,
        "suspended_count": len([u for u in users if not u.is_active]),
    }
