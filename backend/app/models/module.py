from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class Module(Base):
    """Un module appartient à un cours et regroupe des chapitres."""

    __tablename__ = "modules"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    order: Mapped[int] = mapped_column(Integer, default=0)  # position d'affichage

    course_id: Mapped[int] = mapped_column(
        ForeignKey("courses.id", ondelete="CASCADE"), nullable=False, index=True
    )

    course: Mapped["Course"] = relationship("Course", back_populates="modules")
    chapitres: Mapped[list["Chapitre"]] = relationship(
        "Chapitre",
        back_populates="module",
        cascade="all, delete-orphan",
        order_by="Chapitre.order",
    )
