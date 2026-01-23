from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.enterprise import Enterprise
from app.models.ponto import PontoColeta
from app.models.sub_empreendimento import SubEmpreendimento
from app.models.user import User
from app.schemas.ponto import PontoCreate, PontoOut

router = APIRouter(prefix="/pontos-coleta", tags=["pontos-coleta"])


@router.get("/", response_model=List[PontoOut])
def list_pontos(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    empreendimento_id: Optional[str] = None,
    sub_emp_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 200,
) -> List[PontoColeta]:
    query = db.query(PontoColeta)
    if empreendimento_id:
        query = query.filter(PontoColeta.id_emp == empreendimento_id)
    if sub_emp_id:
        query = query.filter(PontoColeta.sub_emp_id == sub_emp_id)
    return query.offset(skip).limit(limit).all()


@router.post("/", response_model=PontoOut, status_code=status.HTTP_201_CREATED)
def create_ponto(
    ponto_in: PontoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PontoColeta:
    empreendimento = db.query(Enterprise).filter(Enterprise.id_emp == ponto_in.id_emp).first()
    if not empreendimento:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empreendimento not found")
    if ponto_in.sub_emp_id:
        sub_emp = (
            db.query(SubEmpreendimento)
            .filter(SubEmpreendimento.id_cad_sub == ponto_in.sub_emp_id)
            .first()
        )
        if not sub_emp:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Sub-empreendimento not found")
    ponto = PontoColeta(**ponto_in.dict())
    db.add(ponto)
    db.commit()
    db.refresh(ponto)
    return ponto
