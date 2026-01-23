from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.enterprise import Enterprise
from app.models.sub_empreendimento import SubEmpreendimento
from app.models.user import User
from app.schemas.sub_empreendimento import SubEmpreendimentoCreate, SubEmpreendimentoOut, SubEmpreendimentoUpdate

router = APIRouter(prefix="/sub-empreendimentos", tags=["sub-empreendimentos"])


@router.get("/", response_model=List[SubEmpreendimentoOut])
def list_sub_empreendimentos(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    id_emp: Optional[str] = Query(default=None, alias="empreendimento_id"),
    skip: int = 0,
    limit: int = 100,
) -> List[SubEmpreendimento]:
    query = db.query(SubEmpreendimento)
    if id_emp:
        query = query.filter(SubEmpreendimento.empreendimento_id == id_emp)
    return query.offset(skip).limit(limit).all()


@router.post("/", response_model=SubEmpreendimentoOut, status_code=status.HTTP_201_CREATED)
def create_sub_empreendimento(
    sub_emp_in: SubEmpreendimentoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubEmpreendimento:
    empreendimento = db.query(Enterprise).filter(Enterprise.id_emp == sub_emp_in.empreendimento_id).first()
    if not empreendimento:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empreendimento not found")
    sub_emp = SubEmpreendimento(**sub_emp_in.dict())
    db.add(sub_emp)
    db.commit()
    db.refresh(sub_emp)
    return sub_emp


@router.get("/{sub_emp_id}", response_model=SubEmpreendimentoOut)
def get_sub_empreendimento(
    sub_emp_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubEmpreendimento:
    sub_emp = db.query(SubEmpreendimento).filter(SubEmpreendimento.id_cad_sub == sub_emp_id).first()
    if not sub_emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sub-empreendimento not found")
    return sub_emp


@router.patch("/{sub_emp_id}", response_model=SubEmpreendimentoOut)
def update_sub_empreendimento(
    sub_emp_id: str,
    sub_emp_in: SubEmpreendimentoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> SubEmpreendimento:
    sub_emp = db.query(SubEmpreendimento).filter(SubEmpreendimento.id_cad_sub == sub_emp_id).first()
    if not sub_emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sub-empreendimento not found")
    update_data = sub_emp_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(sub_emp, field, value)
    db.add(sub_emp)
    db.commit()
    db.refresh(sub_emp)
    return sub_emp


@router.delete("/{sub_emp_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_sub_empreendimento(
    sub_emp_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    sub_emp = db.query(SubEmpreendimento).filter(SubEmpreendimento.id_cad_sub == sub_emp_id).first()
    if not sub_emp:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sub-empreendimento not found")
    db.delete(sub_emp)
    db.commit()
    return None
