"""
Endpoints pour les leçons, imbriqués sous un chapitre :
/courses/{course_id}/modules/{module_id}/chapitres/{chapitre_id}/lecons

Une leçon peut être :
- texte : contenu directement en base (POST /  JSON)
- vidéo/document : upload de fichier (POST /{lecon_id}/file  form-data)
"""
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.deps import get_current_user, get_db, require_teacher
from app.models.lecon import LeconType
from app.models.user import User, UserRole
from app.schemas.lecon import LeconCreate, LeconRead, LeconUpdate
from app.services import chapitre_service, course_service, lecon_service, module_service
from app.utils.file_upload import save_upload_file

router = APIRouter()


def _check_teacher_owns_chapitre(
    db: Session, course_id: int, module_id: int, chapitre_id: int, current_user: User
):
    """Vérifie toute la chaîne de propriété : cours -> module -> chapitre."""
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    module_service.get_module_or_404(db, module_id, course_id)
    return chapitre_service.get_chapitre_or_404(db, chapitre_id, module_id)


@router.get("/", response_model=list[LeconRead])
def list_lecons(
    course_id: int, module_id: int, chapitre_id: int, db: Session = Depends(get_db)
):
    course_service.get_course_or_404(db, course_id)
    module_service.get_module_or_404(db, module_id, course_id)
    chapitre_service.get_chapitre_or_404(db, chapitre_id, module_id)
    return lecon_service.list_lecons_for_chapitre(db, chapitre_id)


@router.post("/", response_model=LeconRead, status_code=status.HTTP_201_CREATED)
def create_lecon(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    lecon_in: LeconCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    """Crée une leçon (texte directement, ou vidéo/document sans fichier pour l'instant)."""
    _check_teacher_owns_chapitre(db, course_id, module_id, chapitre_id, current_user)
    return lecon_service.create_lecon(db, lecon_in, chapitre_id)


@router.post("/{lecon_id}/file", response_model=LeconRead)
async def upload_lecon_file(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    lecon_id: int,
    file: UploadFile,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    """Upload (ou remplace) le fichier vidéo/document associé à une leçon."""
    _check_teacher_owns_chapitre(db, course_id, module_id, chapitre_id, current_user)
    lecon = lecon_service.get_lecon_or_404(db, lecon_id, chapitre_id)

    if lecon.type == LeconType.VIDEO:
        allowed = settings.ALLOWED_VIDEO_EXTENSIONS
    elif lecon.type == LeconType.DOCUMENT:
        allowed = settings.ALLOWED_DOCUMENT_EXTENSIONS
    else:
        allowed = settings.ALLOWED_VIDEO_EXTENSIONS + settings.ALLOWED_DOCUMENT_EXTENSIONS

    relative_path = await save_upload_file(
        file,
        subfolder=f"private/courses/{course_id}/lecons/{lecon_id}",
        allowed_extensions=allowed,
    )
    return lecon_service.attach_file_to_lecon(db, lecon, relative_path)


@router.get("/{lecon_id}/file")
def download_lecon_file(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    lecon_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    token: str | None = None,  # ignoré — utilisé uniquement pour les <video>/<iframe> via URL
):
    """
    Télécharge le fichier vidéo/document d'une leçon.
    Accès réservé à l'enseignant propriétaire ou à un étudiant inscrit au cours.
    Supporte aussi le token en query param ?token=xxx pour les balises media HTML.
    """
    course = course_service.get_course_or_404(db, course_id)
    module_service.get_module_or_404(db, module_id, course_id)
    chapitre = chapitre_service.get_chapitre_or_404(db, chapitre_id, module_id)
    lecon = lecon_service.get_lecon_or_404(db, lecon_id, chapitre_id)

    is_owner = course.teacher_id == current_user.id
    is_enrolled = current_user.role == UserRole.STUDENT and course_service.is_student_enrolled(
        db, current_user.id, course_id
    )
    if not (is_owner or is_enrolled or current_user.is_superuser):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous devez être inscrit à ce cours pour accéder à ce fichier.",
        )

    if not lecon.file_path:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Aucun fichier pour cette leçon.")

    full_path = Path(settings.UPLOAD_DIR) / lecon.file_path
    if not full_path.exists():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Fichier introuvable sur le serveur.")

    return FileResponse(
        full_path,
        filename=f"{lecon.title}{full_path.suffix}",
        # "inline" plutôt que "attachment" : le navigateur n'ouvre pas de
        # popup de téléchargement direct. Combiné à Cache-Control: no-store,
        # ça évite qu'une copie du fichier traîne dans le cache disque du
        # navigateur au-delà de la session (contenu pédagogique protégé).
        content_disposition_type="inline",
        headers={"Cache-Control": "no-store, private"},
    )


@router.put("/{lecon_id}", response_model=LeconRead)
def update_lecon(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    lecon_id: int,
    lecon_in: LeconUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    _check_teacher_owns_chapitre(db, course_id, module_id, chapitre_id, current_user)
    lecon = lecon_service.get_lecon_or_404(db, lecon_id, chapitre_id)
    return lecon_service.update_lecon(db, lecon, lecon_in)


@router.delete("/{lecon_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_lecon(
    course_id: int,
    module_id: int,
    chapitre_id: int,
    lecon_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    _check_teacher_owns_chapitre(db, course_id, module_id, chapitre_id, current_user)
    lecon = lecon_service.get_lecon_or_404(db, lecon_id, chapitre_id)
    lecon_service.delete_lecon(db, lecon)
