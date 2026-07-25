from pydantic import BaseModel, ConfigDict, Field

from app.schemas.exercice import ExerciceRead
from app.schemas.lecon import LeconRead


class ChapitreBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    order: int = 0


class ChapitreCreate(ChapitreBase):
    pass


class ChapitreUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=255)
    order: int | None = None


class ChapitreRead(ChapitreBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    module_id: int


class ChapitreReadWithLecons(ChapitreRead):
    """Vue complète d'un chapitre : ses leçons ET ses exercices."""

    lecons: list[LeconRead] = []
    exercices: list[ExerciceRead] = []
