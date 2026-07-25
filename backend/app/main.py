"""
Point d'entrée de l'application FastAPI.
Assemble : config, middlewares de sécurité, CORS, routers, gestion d'erreurs.
"""
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.logging import setup_logging
from app.core.minio_client import ensure_buckets_exist
from app.db.base_class import Base
from app.db.session import engine
from app.middleware.rate_limit import RateLimitMiddleware
from app.middleware.security_headers import SecurityHeadersMiddleware

# Force l'import de tous les modèles pour que Base.metadata les connaisse.
import app.models  # noqa: F401

setup_logging()

# --- Base de données : création des tables si elles n'existent pas encore ---
# NOTE: ce projet n'a pas (encore) de système de migration (Alembic).
# create_all() est sûr : il ne touche jamais aux tables déjà existantes,
# il crée seulement celles qui manquent. Dès que vous introduisez Alembic,
# remplacez ce bloc par `alembic upgrade head` lancé séparément.
Base.metadata.create_all(bind=engine)

# --- Compte admin par défaut ---
# Crée un compte administrateur au premier démarrage si aucun n'existe encore,
# pour pouvoir accéder à /admin sans devoir manipuler la base à la main.
# Identifiants configurables via .env (DEFAULT_ADMIN_EMAIL / DEFAULT_ADMIN_PASSWORD).
from sqlalchemy.orm import Session as _Session  # noqa: E402

from app.core.security import hash_password as _hash_password  # noqa: E402
from app.db.session import SessionLocal as _SessionLocal  # noqa: E402
from app.models.user import User as _User  # noqa: E402
from app.models.user import UserRole as _UserRole  # noqa: E402


def _seed_default_admin() -> None:
    db: _Session = _SessionLocal()
    try:
        existing = db.query(_User).filter(_User.email == settings.DEFAULT_ADMIN_EMAIL).first()
        if existing:
            return
        db.add(
            _User(
                email=settings.DEFAULT_ADMIN_EMAIL,
                full_name="Administrateur",
                hashed_password=_hash_password(settings.DEFAULT_ADMIN_PASSWORD),
                role=_UserRole.ADMIN,
                is_active=True,
                is_superuser=True,
            )
        )
        db.commit()
    finally:
        db.close()


_seed_default_admin()

# --- Stockage des fichiers ---
# Le stockage actif est le disque local (dossiers uploads/public et
# uploads/private, servis respectivement par /static et par l'endpoint
# protégé .../lecons/{id}/file). Une intégration MinIO existe dans le code
# (app/core/minio_client.py) pour une migration future vers du stockage
# objet, mais n'est pas activée : ensure_buckets_exist() n'est pas appelée.
from pathlib import Path
Path(settings.UPLOAD_DIR, "public").mkdir(parents=True, exist_ok=True)
Path(settings.UPLOAD_DIR, "private").mkdir(parents=True, exist_ok=True)

app = FastAPI(
    title=settings.APP_NAME,
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json" if settings.DEBUG else None,
    docs_url=f"{settings.API_V1_PREFIX}/docs" if settings.DEBUG else None,
    redoc_url=None,
)

# --- Sécurité : hosts de confiance uniquement ---
app.add_middleware(TrustedHostMiddleware, allowed_hosts=settings.ALLOWED_HOSTS)

# --- Sécurité : headers HTTP ---
app.add_middleware(SecurityHeadersMiddleware)

# --- Sécurité : rate limiting ---
app.add_middleware(RateLimitMiddleware)

# --- CORS (whitelist stricte, jamais "*" en production) ---
_cors_origins = [str(origin).rstrip("/") for origin in settings.BACKEND_CORS_ORIGINS] or ["http://localhost:3000"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# --- Fichiers publics (images de couverture des cours) ---
from fastapi.staticfiles import StaticFiles
app.mount(
    "/static",
    StaticFiles(directory=Path(settings.UPLOAD_DIR, "public")),
    name="static",
)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Renvoie des erreurs de validation propres sans exposer de détails internes."""
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Données invalides.", "errors": exc.errors()},
    )


@app.get("/health", tags=["Monitoring"])
def health_check():
    return {"status": "ok"}


app.include_router(api_router, prefix=settings.API_V1_PREFIX)
