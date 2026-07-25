"""
Fonctions de sécurité centrales :
- Hash / vérification des mots de passe (bcrypt via passlib)
- Création / décodage des tokens JWT (access + refresh)

Toute la logique de sécurité passe par ici pour éviter la duplication
et pour avoir un seul endroit à auditer.
"""
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

import bcrypt
import pyotp
from jose import JWTError, jwt

from app.core.config import settings


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except (TypeError, ValueError):
        return False


def create_access_token(subject: str, expires_delta: Optional[timedelta] = None) -> str:
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode = {"exp": expire, "sub": str(subject), "type": "access"}
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_mfa_temp_token(subject: str) -> str:
    """
    Jeton intermédiaire, très courte durée, émis après un mot de passe correct
    mais avant validation du code MFA. Son type ('pre_mfa') empêche qu'il soit
    accepté par get_current_user comme un vrai access token.
    """
    expire = datetime.now(timezone.utc) + timedelta(minutes=5)
    to_encode = {"exp": expire, "sub": str(subject), "type": "pre_mfa"}
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(subject: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode = {"exp": expire, "sub": str(subject), "type": "refresh"}
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> Optional[dict[str, Any]]:
    """Retourne le payload si le token est valide, sinon None."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None


# --- MFA (authentification à deux facteurs, TOTP) -----------------------
# Regroupé ici avec le reste de la sécurité pour n'avoir qu'un seul endroit
# à auditer, comme pour le hashing et les tokens JWT.

def mfa_generate_secret() -> str:
    return pyotp.random_base32()


def mfa_get_qr_code_url(secret: str, email: str) -> str:
    return pyotp.totp.TOTP(secret).provisioning_uri(name=email, issuer_name=settings.APP_NAME)


def mfa_verify_code(secret: str, code: str) -> bool:
    # valid_window=1 accepte la fenêtre précédente/suivante de 30s,
    # pour compenser un léger décalage d'horloge entre serveur et mobile.
    return pyotp.totp.TOTP(secret).verify(code, valid_window=1)
