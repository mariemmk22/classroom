"""
Endpoints de progression étudiant :
- GET  /progress/courses/{course_id}   -> leçons terminées dans ce cours
- PUT  /progress/lecons/{lecon_id}     -> marquer/démarquer une leçon terminée
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_student
from app.models.user import User
from app.schemas.progress import CourseProgressRead, LeconProgressUpdate
from app.services import course_service, progress_service

router = APIRouter()


@router.get("/courses/{course_id}", response_model=CourseProgressRead)
def get_course_progress(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    course_service.get_course_or_404(db, course_id)
    if not course_service.is_student_enrolled(db, current_user.id, course_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous devez être inscrit à ce cours pour consulter votre progression.",
        )
    ids = progress_service.get_completed_lecon_ids_for_course(db, current_user.id, course_id)
    return CourseProgressRead(completed_lecon_ids=ids)


@router.put("/lecons/{lecon_id}", status_code=status.HTTP_204_NO_CONTENT)
def update_lecon_progress(
    lecon_id: int,
    payload: LeconProgressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student),
):
    lecon = progress_service.get_lecon_or_404(db, lecon_id)
    course_id = progress_service.get_course_id_for_lecon(db, lecon)
    if not course_service.is_student_enrolled(db, current_user.id, course_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous devez être inscrit à ce cours pour mettre à jour votre progression.",
        )
    progress_service.set_lecon_completion(db, current_user.id, lecon_id, payload.completed)
