from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.enterprise import Enterprise
from app.models.user import User
from app.schemas.enterprise import EnterpriseCreate, EnterpriseOut, EnterpriseUpdate

router = APIRouter(prefix="/empreendimentos", tags=["empreendimentos"])


def build_nome_emprecodigo(nome_emp: Optional[str], id_cc: Optional[str]) -> Optional[str]:
    if not nome_emp:
        return None
    if id_cc:
        return f"{nome_emp} {id_cc}".strip()
    return nome_emp


@router.get("/", response_model=List[EnterpriseOut])
def list_empreendimentos(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100,
) -> List[Enterprise]:
    return db.query(Enterprise).offset(skip).limit(limit).all()


@router.post("/", response_model=EnterpriseOut, status_code=status.HTTP_201_CREATED)
def create_empreendimento(
    empreendimento_in: EnterpriseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Enterprise:
    payload = empreendimento_in.dict()
    payload["nome_emprecodigo"] = build_nome_emprecodigo(payload.get("nome_emp"), payload.get("id_cc"))
    empreendimento = Enterprise(**payload)
    db.add(empreendimento)
    db.commit()
    db.refresh(empreendimento)
    return empreendimento


@router.get("/{empreendimento_id}", response_model=EnterpriseOut)
def get_empreendimento(
    empreendimento_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Enterprise:
    empreendimento = db.query(Enterprise).filter(Enterprise.id_emp == empreendimento_id).first()
    if not empreendimento:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Empreendimento not found")
    return empreendimento


@router.patch("/{empreendimento_id}", response_model=EnterpriseOut)
def update_empreendimento(
    empreendimento_id: str,
    empreendimento_in: EnterpriseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Enterprise:
    empreendimento = db.query(Enterprise).filter(Enterprise.id_emp == empreendimento_id).first()
    if not empreendimento:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Empreendimento not found")

    update_data = empreendimento_in.dict(exclude_unset=True)
    if "nome_emp" in update_data or "id_cc" in update_data:
        nome_emp = update_data.get("nome_emp", empreendimento.nome_emp)
        id_cc = update_data.get("id_cc", empreendimento.id_cc)
        update_data["nome_emprecodigo"] = build_nome_emprecodigo(nome_emp, id_cc)
    for field, value in update_data.items():
        setattr(empreendimento, field, value)

    db.add(empreendimento)
    db.commit()
    db.refresh(empreendimento)
    return empreendimento


@router.delete("/{empreendimento_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_empreendimento(
    empreendimento_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    empreendimento = db.query(Enterprise).filter(Enterprise.id_emp == empreendimento_id).first()
    if not empreendimento:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Empreendimento not found")

    db.delete(empreendimento)
    db.commit()
    return None
