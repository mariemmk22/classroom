from pydantic import BaseModel, ConfigDict, Field

from app.schemas.chapitre import ChapitreRead, ChapitreReadWithLecons


class ModuleBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    order: int = 0


class ModuleCreate(ModuleBase):
    pass


class ModuleUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=255)
    order: int | None = None


class ModuleRead(ModuleBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    course_id: int


class ModuleReadWithChapitres(ModuleRead):
    chapitres: list[ChapitreReadWithLecons] = []
