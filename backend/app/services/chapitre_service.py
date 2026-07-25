from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.chapitre import Chapitre
from app.schemas.chapitre import ChapitreCreate, ChapitreUpdate


def get_chapitre_or_404(db: Session, chapitre_id: int, module_id: int) -> Chapitre:
    """Le chapitre doit appartenir au module donné (évite l'accès croisé)."""
    chapitre = (
        db.query(Chapitre)
        .filter(Chapitre.id == chapitre_id, Chapitre.module_id == module_id)
        .first()
    )
    if not chapitre:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Chapitre introuvable.")
    return chapitre


def list_chapitres_for_module(db: Session, module_id: int) -> list[Chapitre]:
    return (
        db.query(Chapitre)
        .filter(Chapitre.module_id == module_id)
        .order_by(Chapitre.order)
        .all()
    )


def create_chapitre(db: Session, chapitre_in: ChapitreCreate, module_id: int) -> Chapitre:
    chapitre = Chapitre(title=chapitre_in.title, order=chapitre_in.order, module_id=module_id)
    db.add(chapitre)
    db.commit()
    db.refresh(chapitre)
    return chapitre


def update_chapitre(db: Session, chapitre: Chapitre, chapitre_in: ChapitreUpdate) -> Chapitre:
    update_data = chapitre_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(chapitre, field, value)
    db.commit()
    db.refresh(chapitre)
    return chapitre


def delete_chapitre(db: Session, chapitre: Chapitre) -> None:
    db.delete(chapitre)
    db.commit()
