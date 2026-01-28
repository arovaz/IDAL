from typing import List, Optional, Set

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.parametro import Parametro
from app.models.ponto import PontoColeta
from app.models.reg_parametro import RegistroParametro
from app.models.user import User
from app.schemas.reg_parametro import RegParametroCreate, RegParametroOut

router = APIRouter(prefix="/reg-parametros", tags=["reg-parametros"])


@router.get("/", response_model=List[RegParametroOut])
def list_reg_parametros(
    ponto_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 200,
) -> List[RegistroParametro]:
    query = db.query(RegistroParametro)
    if ponto_id:
        query = query.filter(RegistroParametro.id_ponto == ponto_id)
    return query.offset(skip).limit(limit).all()


@router.post("/", response_model=List[RegParametroOut], status_code=status.HTTP_201_CREATED)
def create_reg_parametros(
    payload: RegParametroCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[RegistroParametro]:
    ponto = db.query(PontoColeta).filter(PontoColeta.id_ponto == payload.id_ponto).first()
    if not ponto:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Ponto not found")

    parametro_ids: Set[str] = set(payload.parametro_ids)
    if not parametro_ids:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Nenhum parâmetro informado")

    parametros = db.query(Parametro).filter(Parametro.id_parametro.in_(parametro_ids)).all()
    if len(parametros) != len(parametro_ids):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Parâmetro inválido")

    registros: List[RegistroParametro] = []
    for parametro in parametros:
        if parametro.valor is None or parametro.unidade is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Parâmetro sem valor ou unidade",
            )
        registro = RegistroParametro(
            parametro=parametro.parametro or "",
            classe=parametro.classe,
            valor=parametro.valor,
            unidade=parametro.unidade,
            sinal=parametro.sinal,
            condicao=parametro.condicao,
            valor_condicao=parametro.valor_condicao,
            id_parametro=parametro.id_parametro,
            id_ponto=payload.id_ponto,
        )
        db.add(registro)
        registros.append(registro)
    db.commit()
    for registro in registros:
        db.refresh(registro)
    return registros
