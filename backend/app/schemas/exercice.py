from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.exercice import ExerciceType


class ExerciceBase(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    type: ExerciceType = ExerciceType.QCM
    question: str = Field(min_length=2)
    options: list[str] | None = None
    correct_answer: str | None = None
    explanation: str | None = None
    order: int = 0

    @field_validator("options")
    @classmethod
    def validate_options_for_qcm(cls, value, info):
        type_value = info.data.get("type")
        if type_value == ExerciceType.QCM and (not value or len(value) < 2):
            raise ValueError("Un QCM doit avoir au moins 2 options.")
        return value


class ExerciceCreate(ExerciceBase):
    pass


class ExerciceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=255)
    type: ExerciceType | None = None
    question: str | None = Field(default=None, min_length=2)
    options: list[str] | None = None
    correct_answer: str | None = None
    explanation: str | None = None
    order: int | None = None


class ExerciceRead(ExerciceBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    chapitre_id: int
