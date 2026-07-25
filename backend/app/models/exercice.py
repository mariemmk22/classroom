import enum

from sqlalchemy import JSON, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class ExerciceType(str, enum.Enum):
    QCM = "qcm"  # choix multiple (options + réponse correcte)
    VRAI_FAUX = "vrai_faux"  # affirmation + vrai/faux
    OUVERTE = "ouverte"  # question ouverte, réponse libre (corrigé indicatif)


class Exercice(Base):
    """Un exercice appartient à un chapitre, au même niveau qu'une leçon."""

    __tablename__ = "exercices"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    order: Mapped[int] = mapped_column(Integer, default=0)

    type: Mapped[ExerciceType] = mapped_column(
        Enum(ExerciceType, name="exercice_type"), default=ExerciceType.QCM, nullable=False
    )

    question: Mapped[str] = mapped_column(Text, nullable=False)
    # Liste de choix pour QCM (ex: ["Paris", "Lyon", "Marseille"]). Nul pour "ouverte".
    options: Mapped[list | None] = mapped_column(JSON, nullable=True)
    # Réponse correcte : index (str) du choix pour QCM/VRAI_FAUX, texte indicatif pour OUVERTE.
    correct_answer: Mapped[str | None] = mapped_column(Text, nullable=True)
    # Explication affichée à l'étudiant après réponse (optionnelle).
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)

    chapitre_id: Mapped[int] = mapped_column(
        ForeignKey("chapitres.id", ondelete="CASCADE"), nullable=False, index=True
    )

    chapitre: Mapped["Chapitre"] = relationship("Chapitre", back_populates="exercices")
