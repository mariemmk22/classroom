from pydantic import BaseModel, ConfigDict, Field

from app.models.lecon import LeconType


class LeconBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    type: LeconType = LeconType.TEXT
    content: str | None = None
    order: int = 0


class LeconCreate(LeconBase):
    """Utilisé pour créer une leçon de type texte (form-data pour video/document)."""
    pass


class LeconUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=255)
    content: str | None = None
    order: int | None = None


class LeconRead(LeconBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    chapitre_id: int
    file_path: str | None = None


class LeconFileUrl(BaseModel):
    """Réponse de GET /lecons/{id}/file : URL pré-signée MinIO, temporaire."""

    url: str
    expires_in: int
