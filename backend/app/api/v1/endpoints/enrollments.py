"""
Endpoints d'inscription : un étudiant s'inscrit à un cours publié,
et peut consulter la liste de ses cours inscrits.
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_student, require_teacher
from app.models.user import User
from app.schemas.enrollment import EnrollmentRead, EnrollmentWithCourse, EnrollmentWithStudent
from app.services import enrollment_service

router = APIRouter()


@router.get("/", response_model=list[EnrollmentWithCourse])
def list_my_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    """Liste des cours auxquels l'étudiant connecté est inscrit."""
    return enrollment_service.list_enrollments_for_student(db, current_user.id)


@router.get("/teacher", response_model=list[EnrollmentWithStudent])
def list_enrollments_for_teacher(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    """Liste de tous les étudiants inscrits aux cours de l'enseignant connecté."""
    return enrollment_service.list_enrollments_for_teacher(db, current_user.id)


@router.post("/{course_id}", response_model=EnrollmentRead, status_code=status.HTTP_201_CREATED)
def enroll_to_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    """L'étudiant s'inscrit à un cours publié."""
    return enrollment_service.enroll_student(db, current_user.id, course_id)


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
def unenroll_from_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    """L'étudiant se désinscrit d'un cours."""
    enrollment_service.unenroll_student(db, current_user.id, course_id)
