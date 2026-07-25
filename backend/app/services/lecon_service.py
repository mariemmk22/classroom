from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.lecon import Lecon
from app.schemas.lecon import LeconCreate, LeconUpdate
from app.utils.file_upload import delete_file_if_exists


def get_lecon_or_404(db: Session, lecon_id: int, chapitre_id: int) -> Lecon:
    """La leçon doit appartenir au chapitre donné (évite l'accès croisé)."""
    lecon = (
        db.query(Lecon)
        .filter(Lecon.id == lecon_id, Lecon.chapitre_id == chapitre_id)
        .first()
    )
    if not lecon:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leçon introuvable.")
    return lecon


def list_lecons_for_chapitre(db: Session, chapitre_id: int) -> list[Lecon]:
    return (
        db.query(Lecon)
        .filter(Lecon.chapitre_id == chapitre_id)
        .order_by(Lecon.order)
        .all()
    )


def create_lecon(db: Session, lecon_in: LeconCreate, chapitre_id: int) -> Lecon:
    lecon = Lecon(
        title=lecon_in.title,
        type=lecon_in.type,
        content=lecon_in.content,
        order=lecon_in.order,
        chapitre_id=chapitre_id,
    )
    db.add(lecon)
    db.commit()
    db.refresh(lecon)
    return lecon


def update_lecon(db: Session, lecon: Lecon, lecon_in: LeconUpdate) -> Lecon:
    update_data = lecon_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(lecon, field, value)
    db.commit()
    db.refresh(lecon)
    return lecon


def attach_file_to_lecon(db: Session, lecon: Lecon, relative_path: str) -> Lecon:
    delete_file_if_exists(lecon.file_path)
    lecon.file_path = relative_path
    db.commit()
    db.refresh(lecon)
    return lecon


def delete_lecon(db: Session, lecon: Lecon) -> None:
    delete_file_if_exists(lecon.file_path)
    db.delete(lecon)
    db.commit()
