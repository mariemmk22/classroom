from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin,
    auth,
    chapitres,
    courses,
    enrollments,
    exercices,
    lecons,
    modules,
    progress,
    users,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentification"])
api_router.include_router(users.router, prefix="/users", tags=["Utilisateurs"])
api_router.include_router(admin.router, prefix="/admin", tags=["Administration"])

api_router.include_router(courses.router, prefix="/courses", tags=["Cours"])
api_router.include_router(
    modules.router, prefix="/courses/{course_id}/modules", tags=["Modules"]
)
api_router.include_router(
    chapitres.router,
    prefix="/courses/{course_id}/modules/{module_id}/chapitres",
    tags=["Chapitres"],
)
api_router.include_router(
    lecons.router,
    prefix="/courses/{course_id}/modules/{module_id}/chapitres/{chapitre_id}/lecons",
    tags=["Leçons"],
)
api_router.include_router(
    exercices.router,
    prefix="/courses/{course_id}/modules/{module_id}/chapitres/{chapitre_id}/exercices",
    tags=["Exercices"],
)
api_router.include_router(
    enrollments.router, prefix="/enrollments", tags=["Inscriptions"]
)
api_router.include_router(progress.router, prefix="/progress", tags=["Progression"])
