from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.user import MFAEnableResponse, UserRead
from app.services import user_service

router = APIRouter()


@router.get("/me", response_model=UserRead)
def read_current_user(current_user: User = Depends(get_current_user)):
    """Route protégée : nécessite un access token valide."""
    return current_user


@router.post("/me/mfa/enable", response_model=MFAEnableResponse)
def enable_mfa(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Active le MFA pour l'utilisateur courant et renvoie le secret + l'URL du QR code
    (le QR code lui-même est généré côté client, ex. avec la lib `qrcode`)."""
    return user_service.enable_mfa(db, current_user)


@router.post("/me/mfa/disable", response_model=UserRead)
def disable_mfa(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return user_service.disable_mfa(db, current_user)
