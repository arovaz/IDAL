from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.parametro import Parametro
from app.models.user import User
from app.schemas.parametro import ParametroCreate, ParametroOut, ParametroUpdate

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


@router.post("/", response_model=ParametroOut, status_code=status.HTTP_201_CREATED)
def create_parametro(
    parametro_in: ParametroCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Parametro:
    parametro = Parametro(**parametro_in.dict())
    db.add(parametro)
    db.commit()
    db.refresh(parametro)
    return parametro


@router.patch("/{parametro_id}", response_model=ParametroOut)
def update_parametro(
    parametro_id: str,
    parametro_in: ParametroUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Parametro:
    parametro = db.query(Parametro).filter(Parametro.id_parametro == parametro_id).first()
    if not parametro:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Parâmetro not found")

    update_data = parametro_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(parametro, field, value)

    db.add(parametro)
    db.commit()
    db.refresh(parametro)
    return parametro
