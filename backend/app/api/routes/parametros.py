from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.parametro import Parametro
from app.models.user import User
from app.schemas.parametro import ParametroOut

router = APIRouter(prefix="/parametros", tags=["parametros"])


@router.get("/", response_model=List[ParametroOut])
def list_parametros(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    classe: Optional[str] = None,
    parametro: Optional[str] = None,
    skip: int = 0,
    limit: int = 200,
) -> List[Parametro]:
    query = db.query(Parametro)
    if classe:
        query = query.filter(Parametro.classe.ilike(f"%{classe}%"))
    if parametro:
        query = query.filter(Parametro.parametro.ilike(f"%{parametro}%"))
    return query.offset(skip).limit(limit).all()
