"""
Endpoints pour les cours.

- L'enseignant fait le CRUD complet sur SES cours (création, upload image,
  mise à jour, publication, suppression).
- Tout le monde peut voir le catalogue des cours publiés (aperçu, sans le
  contenu détaillé des leçons).
- Le détail complet (modules > chapitres > leçons) n'est visible que par
  le propriétaire (enseignant) ou un étudiant inscrit.
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import get_current_user, get_db, require_teacher
from app.models.user import User, UserRole
from app.schemas.course import (
    CourseCreate,
    CourseRead,
    CourseReadDetailed,
    CourseReadFull,
    CourseUpdate,
)
from app.services import course_service
from app.utils.file_upload import save_upload_file

router = APIRouter()


# ---------- Consultation (catalogue public + détail) ----------

@router.get("/", response_model=list[CourseRead])
def list_published_courses(db: Session = Depends(get_db)):
    """Catalogue public des cours publiés (visible sans authentification)."""
    return course_service.list_published_courses(db)


@router.get("/mine", response_model=list[CourseRead])
def list_my_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    """Liste des cours créés par l'enseignant connecté."""
    return course_service.list_courses_for_teacher(db, current_user.id)


@router.get("/{course_id}", response_model=CourseReadFull)
def get_course_detail(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Détail complet d'un cours (modules > chapitres > leçons).
    Accessible uniquement à l'enseignant propriétaire ou à un étudiant inscrit.
    """
    course = course_service.get_course_with_tree_or_404(db, course_id)

    is_owner = course.teacher_id == current_user.id
    is_enrolled = current_user.role == UserRole.STUDENT and course_service.is_student_enrolled(
        db, current_user.id, course_id
    )

    if not (is_owner or is_enrolled or current_user.is_superuser):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous devez être inscrit à ce cours pour le consulter.",
        )

    return course


# ---------- CRUD Enseignant ----------

@router.post("/", response_model=CourseRead, status_code=status.HTTP_201_CREATED)
def create_course(
    course_in: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    return course_service.create_course(db, course_in, current_user)


@router.put("/{course_id}", response_model=CourseRead)
def update_course(
    course_id: int,
    course_in: CourseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    return course_service.update_course(db, course, course_in)


@router.post("/{course_id}/cover-image", response_model=CourseRead)
async def upload_course_cover_image(
    course_id: int,
    file: UploadFile,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    """Upload/remplace l'image de couverture du cours."""
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)

    relative_path = await save_upload_file(
        file, subfolder=f"public/courses/{course_id}/cover", allowed_extensions=settings.ALLOWED_IMAGE_EXTENSIONS
    )
    return course_service.update_course_cover_image(db, course, relative_path)


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    course_service.delete_course(db, course)
