"""
Endpoints pour les exercices, imbriqués sous un chapitre (au même niveau que les
leçons) : /courses/{course_id}/modules/{module_id}/chapitres/{chapitre_id}/exercices
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_teacher
from app.models.user import User
from app.schemas.exercice import ExerciceCreate, ExerciceRead, ExerciceUpdate
from app.services import chapitre_service, course_service, exercice_service, module_service

router = APIRouter()


def _check_teacher_owns_chapitre(
    db: Session, course_id: int, module_id: int, chapitre_id: int, current_user: User
):
    """Vérifie toute la chaîne de propriété : cours -> module -> chapitre."""
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    module_service.get_module_or_404(db, module_id, course_id)
    return chapitre_service.get_chapitre_or_404(db, chapitre_id, module_id)


@router.get("/", response_model=list[ExerciceRead])
def list_exercices(
    course_id: int, module_id: int, chapitre_id: int, db: Session = Depends(get_db)
):
    course_service.get_course_or_404(db, course_id)
    module_service.get_module_or_404(db, module_id, course_id)
    chapitre_service.get_chapitre_or_404(db, chapitre_id, module_id)
    return exercice_service.list_exercices_for_chapitre(db, chapitre_id)


@router.post("/", response_model=ExerciceRead, status_code=status.HTTP_201_CREATED)
def create_exercice(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    exercice_in: ExerciceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    _check_teacher_owns_chapitre(db, course_id, module_id, chapitre_id, current_user)
    return exercice_service.create_exercice(db, exercice_in, chapitre_id)


@router.put("/{exercice_id}", response_model=ExerciceRead)
def update_exercice(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    exercice_id: int,
    exercice_in: ExerciceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    _check_teacher_owns_chapitre(db, course_id, module_id, chapitre_id, current_user)
    exercice = exercice_service.get_exercice_or_404(db, exercice_id, chapitre_id)
    return exercice_service.update_exercice(db, exercice, exercice_in)


@router.delete("/{exercice_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_exercice(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    exercice_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    _check_teacher_owns_chapitre(db, course_id, module_id, chapitre_id, current_user)
    exercice = exercice_service.get_exercice_or_404(db, exercice_id, chapitre_id)
    exercice_service.delete_exercice(db, exercice)
