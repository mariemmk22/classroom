"""
Endpoints pour les chapitres, imbriqués sous un module :
/courses/{course_id}/modules/{module_id}/chapitres
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_teacher
from app.models.user import User
from app.schemas.chapitre import ChapitreCreate, ChapitreRead, ChapitreUpdate
from app.services import chapitre_service, course_service, module_service

router = APIRouter()


@router.get("/", response_model=list[ChapitreRead])
def list_chapitres(course_id: int, module_id: int, db: Session = Depends(get_db)):
    course_service.get_course_or_404(db, course_id)
    module_service.get_module_or_404(db, module_id, course_id)
    return chapitre_service.list_chapitres_for_module(db, module_id)


@router.post("/", response_model=ChapitreRead, status_code=status.HTTP_201_CREATED)
def create_chapitre(
    course_id: int,
    module_id: int,
    chapitre_in: ChapitreCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    module_service.get_module_or_404(db, module_id, course_id)
    return chapitre_service.create_chapitre(db, chapitre_in, module_id)


@router.put("/{chapitre_id}", response_model=ChapitreRead)
def update_chapitre(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    chapitre_in: ChapitreUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    module_service.get_module_or_404(db, module_id, course_id)
    chapitre = chapitre_service.get_chapitre_or_404(db, chapitre_id, module_id)
    return chapitre_service.update_chapitre(db, chapitre, chapitre_in)


@router.delete("/{chapitre_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_chapitre(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    module_service.get_module_or_404(db, module_id, course_id)
    chapitre = chapitre_service.get_chapitre_or_404(db, chapitre_id, module_id)
    chapitre_service.delete_chapitre(db, chapitre)
