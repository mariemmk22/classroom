from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.exercice import Exercice
from app.schemas.exercice import ExerciceCreate, ExerciceUpdate


def get_exercice_or_404(db: Session, exercice_id: int, chapitre_id: int) -> Exercice:
    """L'exercice doit appartenir au chapitre donné (évite l'accès croisé)."""
    exercice = (
        db.query(Exercice)
        .filter(Exercice.id == exercice_id, Exercice.chapitre_id == chapitre_id)
        .first()
    )
    if not exercice:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercice introuvable.")
    return exercice


def list_exercices_for_chapitre(db: Session, chapitre_id: int) -> list[Exercice]:
    return (
        db.query(Exercice)
        .filter(Exercice.chapitre_id == chapitre_id)
        .order_by(Exercice.order)
        .all()
    )


def create_exercice(db: Session, exercice_in: ExerciceCreate, chapitre_id: int) -> Exercice:
    exercice = Exercice(
        title=exercice_in.title,
        type=exercice_in.type,
        question=exercice_in.question,
        options=exercice_in.options,
        correct_answer=exercice_in.correct_answer,
        explanation=exercice_in.explanation,
        order=exercice_in.order,
        chapitre_id=chapitre_id,
    )
    db.add(exercice)
    db.commit()
    db.refresh(exercice)
    return exercice


def update_exercice(db: Session, exercice: Exercice, exercice_in: ExerciceUpdate) -> Exercice:
    update_data = exercice_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(exercice, field, value)
    db.commit()
    db.refresh(exercice)
    return exercice


def delete_exercice(db: Session, exercice: Exercice) -> None:
    db.delete(exercice)
    db.commit()
