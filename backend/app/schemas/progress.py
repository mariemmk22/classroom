from pydantic import BaseModel


class CourseProgressRead(BaseModel):
    """Progression d'un étudiant dans un cours : IDs des leçons terminées."""

    completed_lecon_ids: list[int]


class LeconProgressUpdate(BaseModel):
    completed: bool
