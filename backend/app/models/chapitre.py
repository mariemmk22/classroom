from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class Chapitre(Base):
    """Un chapitre appartient à un module et regroupe des leçons."""

    __tablename__ = "chapitres"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    order: Mapped[int] = mapped_column(Integer, default=0)

    module_id: Mapped[int] = mapped_column(
        ForeignKey("modules.id", ondelete="CASCADE"), nullable=False, index=True
    )

    module: Mapped["Module"] = relationship("Module", back_populates="chapitres")
    lecons: Mapped[list["Lecon"]] = relationship(
        "Lecon",
        back_populates="chapitre",
        cascade="all, delete-orphan",
        order_by="Lecon.order",
    )
    exercices: Mapped[list["Exercice"]] = relationship(
        "Exercice",
        back_populates="chapitre",
        cascade="all, delete-orphan",
        order_by="Exercice.order",
    )
