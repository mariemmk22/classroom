from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.course import Course
from app.models.enrollment import Enrollment


def list_enrollments_for_student(db: Session, student_id: int) -> list[Enrollment]:
    return (
        db.query(Enrollment)
        .options(joinedload(Enrollment.course))
        .filter(Enrollment.student_id == student_id)
        .all()
    )


def list_enrollments_for_teacher(db: Session, teacher_id: int) -> list[Enrollment]:
    """
    Retourne toutes les inscriptions aux cours de l'enseignant donné.
    Charge également student + course pour éviter les N+1 queries.
    """
    return (
        db.query(Enrollment)
        .join(Enrollment.course)
        .options(joinedload(Enrollment.student), joinedload(Enrollment.course))
        .filter(Course.teacher_id == teacher_id)
        .order_by(Enrollment.enrolled_at.desc())
        .all()
    )


def enroll_student(db: Session, student_id: int, course_id: int) -> Enrollment:
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Cours introuvable.")
    if not course.is_published:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ce cours n'est pas encore publié.",
        )

    existing = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == student_id, Enrollment.course_id == course_id)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vous êtes déjà inscrit à ce cours.",
        )

    enrollment = Enrollment(student_id=student_id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment


def unenroll_student(db: Session, student_id: int, course_id: int) -> None:
    enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.student_id == student_id, Enrollment.course_id == course_id)
        .first()
    )
    if not enrollment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Inscription introuvable."
        )
    db.delete(enrollment)
    db.commit()
