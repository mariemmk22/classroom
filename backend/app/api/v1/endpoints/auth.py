from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db
from app.core.security import (
    create_access_token,
    create_mfa_temp_token,
    create_refresh_token,
    decode_token,
)
from app.schemas.token import LoginResponse, RefreshRequest, Token
from app.schemas.user import MFAVerifyRequest, UserCreate, UserLogin, UserRead
from app.services import user_service

router = APIRouter()


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = user_service.get_user_by_email(db, user_in.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Un compte existe déjà avec cet email.",
        )
    user = user_service.create_user(db, user_in)
    return user


@router.post("/login", response_model=LoginResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    user = user_service.authenticate_user(db, credentials.email, credentials.password)
    if not user:
        # Message volontairement générique pour ne pas révéler
        # si c'est l'email ou le mot de passe qui est incorrect.
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect.",
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Compte désactivé.")

    if user.mfa_enabled:
        # Étape intermédiaire : pas de vrais tokens tant que le code MFA n'est pas validé.
        return LoginResponse(
            mfa_required=True,
            temp_token=create_mfa_temp_token(subject=str(user.id)),
        )

    return LoginResponse(
        mfa_required=False,
        access_token=create_access_token(subject=str(user.id)),
        refresh_token=create_refresh_token(subject=str(user.id)),
    )


@router.post("/mfa/verify", response_model=Token)
def verify_mfa(payload: MFAVerifyRequest, db: Session = Depends(get_db)):
    data = decode_token(payload.temp_token)
    if not data or data.get("type") != "pre_mfa":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Jeton temporaire invalide ou expiré.",
        )

    user = user_service.get_user_by_id(db, int(data["sub"]))
    if not user or not user_service.verify_user_mfa_code(user, payload.code):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Code MFA invalide.")

    return Token(
        access_token=create_access_token(subject=str(user.id)),
        refresh_token=create_refresh_token(subject=str(user.id)),
    )


@router.post("/refresh", response_model=Token)
def refresh_token(payload: RefreshRequest):
    data = decode_token(payload.refresh_token)
    if not data or data.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token invalide ou expiré.",
        )

    user_id = data["sub"]
    return Token(
        access_token=create_access_token(subject=user_id),
        refresh_token=create_refresh_token(subject=user_id),
    )
