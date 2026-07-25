from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.course import CourseRead


class StudentInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str | None = None
    email: str


class EnrollmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    student_id: int
    course_id: int
    enrolled_at: datetime


class EnrollmentWithCourse(EnrollmentRead):
    course: CourseRead


class EnrollmentWithStudent(EnrollmentRead):
    """Utilisé par l'enseignant pour voir ses étudiants inscrits."""
    student: StudentInfo
    course: CourseRead
