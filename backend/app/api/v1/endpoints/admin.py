"""
Endpoints réservés aux administrateurs : gestion des comptes utilisateurs
et statistiques globales de la plateforme.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_admin
from app.models.user import User
from app.schemas.admin import StatsResponse
from app.schemas.user import UserRead
from app.services import user_service

router = APIRouter()


@router.get("/users", response_model=list[UserRead])
def get_users(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return user_service.list_all_users(db)


@router.patch("/users/{user_id}/suspend", response_model=UserRead)
def suspend_user(
    user_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    user = user_service.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur introuvable.")
    return user_service.set_user_active(db, user, is_active=False)


@router.patch("/users/{user_id}/activate", response_model=UserRead)
def activate_user(
    user_id: int,
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    user = user_service.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Utilisateur introuvable.")
    return user_service.set_user_active(db, user, is_active=True)


@router.get("/stats", response_model=StatsResponse)
def get_stats(
    db: Session = Depends(get_db),
    _admin: User = Depends(require_admin),
):
    return user_service.get_platform_stats(db)
