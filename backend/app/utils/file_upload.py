"""
Gestion sécurisée des uploads de fichiers (vidéos, documents, images de cours).

Règles de sécurité appliquées :
- Extension validée par une whitelist (jamais de blacklist)
- Nom de fichier généré (UUID) : jamais le nom fourni par l'utilisateur,
  pour éviter le path traversal et les collisions
- Taille maximale vérifiée pendant l'écriture (pas seulement Content-Length,
  qui peut être falsifié)
"""
import os
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile, status

from app.core.config import settings


def _validate_extension(filename: str, allowed_extensions: list[str]) -> str:
    extension = Path(filename).suffix.lstrip(".").lower()
    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Extension '.{extension}' non autorisée. "
            f"Extensions acceptées : {', '.join(allowed_extensions)}",
        )
    return extension


async def save_upload_file(
    upload_file: UploadFile,
    subfolder: str,
    allowed_extensions: list[str],
) -> str:
    """
    Sauvegarde un fichier uploadé sur disque, de façon sécurisée.
    Retourne le chemin relatif (à stocker en base de données).
    """
    if not upload_file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Nom de fichier manquant."
        )

    extension = _validate_extension(upload_file.filename, allowed_extensions)

    # Nom de fichier totalement contrôlé côté serveur (pas d'input utilisateur)
    safe_filename = f"{uuid.uuid4().hex}.{extension}"

    target_dir = Path(settings.UPLOAD_DIR) / subfolder
    target_dir.mkdir(parents=True, exist_ok=True)
    target_path = target_dir / safe_filename

    max_size_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    total_written = 0
    chunk_size = 1024 * 1024  # 1 Mo

    try:
        with open(target_path, "wb") as buffer:
            while chunk := await upload_file.read(chunk_size):
                total_written += len(chunk)
                if total_written > max_size_bytes:
                    buffer.close()
                    os.remove(target_path)
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail=f"Fichier trop volumineux (max {settings.MAX_UPLOAD_SIZE_MB} Mo).",
                    )
                buffer.write(chunk)
    finally:
        await upload_file.close()

    # Chemin relatif stocké en base, servi ensuite via /uploads/...
    return f"{subfolder}/{safe_filename}"


def delete_file_if_exists(relative_path: str | None) -> None:
    if not relative_path:
        return
    full_path = Path(settings.UPLOAD_DIR) / relative_path
    if full_path.exists() and full_path.is_file():
        full_path.unlink()


def get_public_url(relative_path: str | None) -> str | None:
    """
    Construit l'URL publique d'un fichier stocké dans uploads/public/.
    Le frontend l'utilise directement en src d'une balise <img>.
    Ex: "public/courses/1/cover/abc.jpg" -> "/static/courses/1/cover/abc.jpg"
    (servi par le mount StaticFiles de FastAPI)
    """
    if not relative_path:
        return None
    # Retire le préfixe "public/" car StaticFiles est monté sur uploads/public/
    without_prefix = relative_path.removeprefix("public/")
    return f"/static/{without_prefix}"
