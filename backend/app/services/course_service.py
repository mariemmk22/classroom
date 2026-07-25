"""
Couche service pour les cours : CRUD + règles d'accès.

Règle centrale : un enseignant ne peut modifier/supprimer QUE ses propres
cours. Un étudiant ne peut consulter le détail complet QUE des cours
auxquels il est inscrit (ou publiés, pour la vue "catalogue").
"""
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.chapitre import Chapitre
from app.models.course import Course
from app.models.enrollment import Enrollment
from app.models.module import Module
from app.models.user import User
from app.schemas.course import CourseCreate, CourseUpdate
from app.utils.file_upload import delete_file_if_exists


def get_course_or_404(db: Session, course_id: int) -> Course:
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cours introuvable.")
    return course


def get_course_with_tree_or_404(db: Session, course_id: int) -> Course:
    """Charge le cours avec modules > chapitres > leçons (eager loading)."""
    course = (
        db.query(Course)
        .options(
            joinedload(Course.modules).joinedload(Module.chapitres).joinedload(Chapitre.lecons),
            joinedload(Course.modules).joinedload(Module.chapitres).joinedload(Chapitre.exercices),
            joinedload(Course.teacher),
        )
        .filter(Course.id == course_id)
        .first()
    )
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cours introuvable.")
    return course


def ensure_course_owner(course: Course, current_user: User) -> None:
    """Vérifie que l'utilisateur courant est bien le propriétaire du cours."""
    if course.teacher_id != current_user.id and not current_user.is_superuser:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à modifier ce cours.",
        )


def is_student_enrolled(db: Session, student_id: int, course_id: int) -> bool:
    return (
        db.query(Enrollment)
        .filter(Enrollment.student_id == student_id, Enrollment.course_id == course_id)
        .first()
        is not None
    )


def list_courses_for_teacher(db: Session, teacher_id: int) -> list[Course]:
    return db.query(Course).filter(Course.teacher_id == teacher_id).all()


def list_published_courses(db: Session) -> list[Course]:
    """Catalogue public : uniquement les cours publiés."""
    return db.query(Course).filter(Course.is_published.is_(True)).all()


def create_course(db: Session, course_in: CourseCreate, teacher: User) -> Course:
    course = Course(
        title=course_in.title,
        description=course_in.description,
        teacher_id=teacher.id,
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return course


def update_course(db: Session, course: Course, course_in: CourseUpdate) -> Course:
    update_data = course_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(course, field, value)
    db.commit()
    db.refresh(course)
    return course


def update_course_cover_image(db: Session, course: Course, relative_path: str) -> Course:
    delete_file_if_exists(course.cover_image_path)
    course.cover_image_path = relative_path
    db.commit()
    db.refresh(course)
    return course


def delete_course(db: Session, course: Course) -> None:
    delete_file_if_exists(course.cover_image_path)
    db.delete(course)  # cascade supprime modules/chapitres/leçons/inscriptions
    db.commit()
