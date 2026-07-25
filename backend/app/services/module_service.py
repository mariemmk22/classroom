from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.module import Module
from app.schemas.module import ModuleCreate, ModuleUpdate


def get_module_or_404(db: Session, module_id: int, course_id: int) -> Module:
    """Le module doit appartenir au cours donné (évite l'accès croisé entre cours)."""
    module = (
        db.query(Module)
        .filter(Module.id == module_id, Module.course_id == course_id)
        .first()
    )
    if not module:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Module introuvable.")
    return module


def list_modules_for_course(db: Session, course_id: int) -> list[Module]:
    return (
        db.query(Module)
        .filter(Module.course_id == course_id)
        .order_by(Module.order)
        .all()
    )


def create_module(db: Session, module_in: ModuleCreate, course_id: int) -> Module:
    module = Module(title=module_in.title, order=module_in.order, course_id=course_id)
    db.add(module)
    db.commit()
    db.refresh(module)
    return module


def update_module(db: Session, module: Module, module_in: ModuleUpdate) -> Module:
    update_data = module_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(module, field, value)
    db.commit()
    db.refresh(module)
    return module


def delete_module(db: Session, module: Module) -> None:
    db.delete(module)
    db.commit()
