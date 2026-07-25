import enum

from sqlalchemy import Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class LeconType(str, enum.Enum):
    TEXT = "text"       # contenu texte/HTML
    VIDEO = "video"      # fichier vidéo uploadé
    DOCUMENT = "document"  # PDF / support de cours


class Lecon(Base):
    """Une leçon est l'unité de contenu la plus fine, dans un chapitre."""

    __tablename__ = "lecons"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    order: Mapped[int] = mapped_column(Integer, default=0)

    type: Mapped[LeconType] = mapped_column(
        Enum(LeconType, name="lecon_type"), default=LeconType.TEXT, nullable=False
    )

    content: Mapped[str] = mapped_column(Text, nullable=True)  # texte si type=text
    file_path: Mapped[str] = mapped_column(String(500), nullable=True)  # chemin si video/document

    chapitre_id: Mapped[int] = mapped_column(
        ForeignKey("chapitres.id", ondelete="CASCADE"), nullable=False, index=True
    )

    chapitre: Mapped["Chapitre"] = relationship("Chapitre", back_populates="lecons")
