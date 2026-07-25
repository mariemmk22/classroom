"""
Configuration centralisée de l'application.
Toutes les valeurs sensibles viennent des variables d'environnement (.env),
jamais codées en dur dans le code source.
"""
import json
from functools import lru_cache
from typing import Annotated, List

from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    # --- App ---
    APP_NAME: str = "MyProject API"
    ENV: str = "development"  # development | staging | production
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    # --- Sécurité ---
    SECRET_KEY: str  # obligatoire, doit venir du .env (jamais de valeur par défaut ici)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # --- CORS ---
    BACKEND_CORS_ORIGINS: Annotated[List[AnyHttpUrl], NoDecode] = []

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v):
        if isinstance(v, str):
            if v.startswith("["):
                return json.loads(v)
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v

    # --- Base de données ---
    DATABASE_URL: str

    # --- Rate limiting ---
    RATE_LIMIT_PER_MINUTE: int = 60

    # --- Trusted hosts (protection Host header attack) ---
    ALLOWED_HOSTS: Annotated[List[str], NoDecode] = ["localhost", "127.0.0.1"]

    # --- Upload de fichiers (cours) ---
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_MB: int = 200
    ALLOWED_VIDEO_EXTENSIONS: Annotated[List[str], NoDecode] = ["mp4", "webm", "mov"]
    ALLOWED_DOCUMENT_EXTENSIONS: Annotated[List[str], NoDecode] = ["pdf", "ppt", "pptx", "doc", "docx"]
    ALLOWED_IMAGE_EXTENSIONS: Annotated[List[str], NoDecode] = ["jpg", "jpeg", "png", "webp"]

    @field_validator(
        "ALLOWED_VIDEO_EXTENSIONS",
        "ALLOWED_DOCUMENT_EXTENSIONS",
        "ALLOWED_IMAGE_EXTENSIONS",
        mode="before",
    )
    @classmethod
    def assemble_extensions(cls, v):
        if isinstance(v, str):
            if v.startswith("["):
                return json.loads(v)
            return [ext.strip().lower() for ext in v.split(",") if ext.strip()]
        return v

    @field_validator("ALLOWED_HOSTS", mode="before")
    @classmethod
    def assemble_allowed_hosts(cls, v):
        if isinstance(v, str):
            if v.startswith("["):
                return json.loads(v)
            return [host.strip() for host in v.split(",") if host.strip()]
        return v

    # --- MinIO (stockage objet : vidéos, documents, images — optionnel) ---
    # MINIO_ENDPOINT : utilisé par le BACKEND pour parler à MinIO
    #   (ex: "minio:9000" sur le réseau interne docker-compose).
    # MINIO_PUBLIC_ENDPOINT : utilisé pour construire les URLs données au
    #   NAVIGATEUR (ex: "localhost:9000" ou "cdn.mondomaine.com"). Si vide,
    #   on retombe sur MINIO_ENDPOINT (cas du dev local sans docker).
    # NOTE: non utilisé actuellement (voir main.py) — le stockage actif est
    # le disque local. Conservé pour une migration future vers MinIO.
    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_PUBLIC_ENDPOINT: str = ""
    MINIO_ACCESS_KEY: str = "minioadmin"
    MINIO_SECRET_KEY: str = "minioadmin123"
    MINIO_SECURE: bool = False
    MINIO_BUCKET_PUBLIC: str = "classroom-public"
    MINIO_BUCKET_PRIVATE: str = "classroom-private"
    MINIO_PRESIGNED_EXPIRY_SECONDS: int = 3600

    # --- Compte admin par défaut (créé au premier démarrage) ---
    DEFAULT_ADMIN_EMAIL: str = "admin@classroom.dev"
    DEFAULT_ADMIN_PASSWORD: str = "Admin123!"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )


@lru_cache
def get_settings() -> Settings:
    """Cache les settings pour éviter de relire le .env à chaque appel."""
    return Settings()


settings = get_settings()
