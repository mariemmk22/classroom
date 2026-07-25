"""
Endpoints pour les modules, imbriqués sous un cours : /courses/{course_id}/modules
Seul le propriétaire du cours (enseignant) peut créer/modifier/supprimer.
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.deps import get_db, require_teacher
from app.models.user import User
from app.schemas.module import ModuleCreate, ModuleRead, ModuleUpdate
from app.services import course_service, module_service

router = APIRouter()


@router.get("/", response_model=list[ModuleRead])
def list_modules(course_id: int, db: Session = Depends(get_db)):
    course_service.get_course_or_404(db, course_id)  # 404 si le cours n'existe pas
    return module_service.list_modules_for_course(db, course_id)


@router.post("/", response_model=ModuleRead, status_code=status.HTTP_201_CREATED)
def create_module(
    course_id: int,
    module_in: ModuleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    return module_service.create_module(db, module_in, course_id)


@router.put("/{module_id}", response_model=ModuleRead)
def update_module(
    course_id: int,
    module_id: int,
    module_in: ModuleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    module = module_service.get_module_or_404(db, module_id, course_id)
    return module_service.update_module(db, module, module_in)


@router.delete("/{module_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_module(
    course_id: int,
    module_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    course = course_service.get_course_or_404(db, course_id)
    course_service.ensure_course_owner(course, current_user)
    module = module_service.get_module_or_404(db, module_id, course_id)
    module_service.delete_module(db, module)
