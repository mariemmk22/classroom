from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.chapitre import Chapitre
from app.models.lecon import Lecon
from app.models.lecon_progress import LeconProgress
from app.models.module import Module


def get_completed_lecon_ids_for_course(db: Session, student_id: int, course_id: int) -> list[int]:
    """IDs des leçons de ce cours que l'étudiant a marquées terminées."""
    rows = (
        db.query(LeconProgress.lecon_id)
        .join(Lecon, LeconProgress.lecon_id == Lecon.id)
        .join(Chapitre, Lecon.chapitre_id == Chapitre.id)
        .join(Module, Chapitre.module_id == Module.id)
        .filter(LeconProgress.student_id == student_id, Module.course_id == course_id)
        .all()
    )
    return [row[0] for row in rows]


def get_lecon_or_404(db: Session, lecon_id: int) -> Lecon:
    lecon = db.query(Lecon).filter(Lecon.id == lecon_id).first()
    if not lecon:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Leçon introuvable.")
    return lecon


def get_course_id_for_lecon(db: Session, lecon: Lecon) -> int:
    """Remonte la chaîne leçon -> chapitre -> module -> cours."""
    chapitre = db.query(Chapitre).filter(Chapitre.id == lecon.chapitre_id).first()
    module = db.query(Module).filter(Module.id == chapitre.module_id).first()
    return module.course_id


def set_lecon_completion(db: Session, student_id: int, lecon_id: int, completed: bool) -> None:
    """Marque (ou démarque) une leçon comme terminée pour cet étudiant. Idempotent."""
    lecon = get_lecon_or_404(db, lecon_id)

    existing = (
        db.query(LeconProgress)
        .filter(LeconProgress.student_id == student_id, LeconProgress.lecon_id == lecon.id)
        .first()
    )

    if completed and not existing:
        db.add(LeconProgress(student_id=student_id, lecon_id=lecon.id))
        db.commit()
    elif not completed and existing:
        db.delete(existing)
        db.commit()
