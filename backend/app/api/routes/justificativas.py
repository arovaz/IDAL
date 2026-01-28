from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.justificativa import Justificativa
from app.models.user import User
from app.schemas.justificativa import JustificativaCreate, JustificativaOut, JustificativaUpdate

router = APIRouter(prefix="/justificativas", tags=["justificativas"])


def derive_status(value: Optional[str]) -> str:
    if value and value.strip():
        return "Justificado"
    return "Pendente"


@router.get("/", response_model=List[JustificativaOut])
def list_justificativas(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    id_emp: Optional[str] = None,
    status_jus: Optional[str] = None,
    id_reg_parametro: Optional[str] = None,
    skip: int = 0,
    limit: int = 200,
) -> List[Justificativa]:
    query = db.query(Justificativa)
    if id_emp:
        query = query.filter(Justificativa.id_emp == id_emp)
    if status_jus:
        query = query.filter(Justificativa.status_jus == status_jus)
    if id_reg_parametro:
        query = query.filter(Justificativa.id_reg_parametro == id_reg_parametro)
    return query.offset(skip).limit(limit).all()


@router.post("/", response_model=JustificativaOut, status_code=status.HTTP_201_CREATED)
def create_justificativa(
    justificativa_in: JustificativaCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Justificativa:
    payload = justificativa_in.dict()
    payload["status_jus"] = derive_status(payload.get("justificativa"))
    justificativa = Justificativa(**payload)
    db.add(justificativa)
    db.commit()
    db.refresh(justificativa)
    return justificativa


@router.patch("/{justificativa_id}", response_model=JustificativaOut)
def update_justificativa(
    justificativa_id: str,
    justificativa_in: JustificativaUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Justificativa:
    justificativa = db.query(Justificativa).filter(Justificativa.id_just == justificativa_id).first()
    if not justificativa:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Justificativa not found")

    update_data = justificativa_in.dict(exclude_unset=True)
    if "justificativa" in update_data:
        update_data["status_jus"] = derive_status(update_data.get("justificativa"))
    for field, value in update_data.items():
        setattr(justificativa, field, value)

    db.add(justificativa)
    db.commit()
    db.refresh(justificativa)
    return justificativa


@router.delete("/{justificativa_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_justificativa(
    justificativa_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    justificativa = db.query(Justificativa).filter(Justificativa.id_just == justificativa_id).first()
    if not justificativa:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Justificativa not found")

    db.delete(justificativa)
    db.commit()
    return None
