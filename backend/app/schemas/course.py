from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, computed_field

from app.schemas.module import ModuleRead, ModuleReadWithChapitres
from app.utils.file_upload import get_public_url


class CourseBase(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    description: str | None = None


class CourseCreate(CourseBase):
    """Utilisé pour la création (form-data, car l'image de couverture est optionnelle)."""
    pass


class CourseUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    description: str | None = None
    is_published: bool | None = None


class TeacherInfo(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str | None = None
    email: str


class CourseRead(CourseBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    is_published: bool
    cover_image_path: str | None = None
    teacher_id: int
    created_at: datetime
    updated_at: datetime

    @computed_field
    @property
    def cover_image_url(self) -> str | None:
        """
        URL directe (bucket MinIO public, lecture anonyme) vers l'image de
        couverture. Le frontend n'a plus besoin de connaître le bucket ou
        l'endpoint MinIO : il utilise cette URL telle quelle.
        """
        if not self.cover_image_path:
            return None
        return get_public_url(self.cover_image_path)


class CourseReadDetailed(CourseRead):
    """Vue détaillée : cours + modules + chapitres (sans le contenu des leçons)."""
    modules: list[ModuleRead] = []


class CourseReadFull(CourseRead):
    """Vue complète pour l'étudiant inscrit : tout l'arbre jusqu'aux leçons."""
    teacher: TeacherInfo
    modules: list[ModuleReadWithChapitres] = []
