"""
Importe tous les modèles pour que `Base.metadata` les connaisse, quel que
soit l'ordre d'import ailleurs dans l'application. Indispensable pour que
`Base.metadata.create_all()` (voir main.py) crée bien TOUTES les tables.
"""
from app.models.chapitre import Chapitre  # noqa: F401
from app.models.course import Course  # noqa: F401
from app.models.enrollment import Enrollment  # noqa: F401
from app.models.exercice import Exercice  # noqa: F401
from app.models.lecon import Lecon  # noqa: F401
from app.models.lecon_progress import LeconProgress  # noqa: F401
from app.models.module import Module  # noqa: F401
from app.models.user import User  # noqa: F401
