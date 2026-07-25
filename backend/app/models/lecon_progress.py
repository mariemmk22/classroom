from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base


class LeconProgress(Base):
    """
    Marque qu'un étudiant a terminé une leçon donnée.
    Une ligne = une leçon cochée "terminée" par un étudiant (présence de la
    ligne = terminée ; pas de ligne = pas terminée). C'est ce qui manquait
    pour que la progression survive à un rechargement de page : avant,
    elle n'existait qu'en mémoire côté navigateur (useState React).
    """

    __tablename__ = "lecon_progress"
    __table_args__ = (
        UniqueConstraint("student_id", "lecon_id", name="uq_student_lecon_progress"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    student_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    lecon_id: Mapped[int] = mapped_column(
        ForeignKey("lecons.id", ondelete="CASCADE"), nullable=False, index=True
    )

    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    student: Mapped["User"] = relationship("User")
    lecon: Mapped["Lecon"] = relationship("Lecon")
