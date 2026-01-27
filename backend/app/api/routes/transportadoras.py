from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.transportadora import Transportadora
from app.models.user import User
from app.schemas.transportadora import TransportadoraCreate, TransportadoraOut, TransportadoraUpdate

router = APIRouter(prefix="/transportadoras", tags=["transportadoras"])


@router.get("/", response_model=List[TransportadoraOut])
def list_transportadoras(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 100,
) -> List[Transportadora]:
    return db.query(Transportadora).offset(skip).limit(limit).all()


@router.post("/", response_model=TransportadoraOut, status_code=status.HTTP_201_CREATED)
def create_transportadora(
    transportadora_in: TransportadoraCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Transportadora:
    transportadora = Transportadora(**transportadora_in.dict())
    db.add(transportadora)
    db.commit()
    db.refresh(transportadora)
    return transportadora


@router.patch("/{transportadora_id}", response_model=TransportadoraOut)
def update_transportadora(
    transportadora_id: str,
    transportadora_in: TransportadoraUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Transportadora:
    transportadora = db.query(Transportadora).filter(Transportadora.id_transportadora == transportadora_id).first()
    if not transportadora:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transportadora not found")

    update_data = transportadora_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(transportadora, field, value)

    db.add(transportadora)
    db.commit()
    db.refresh(transportadora)
    return transportadora


@router.delete("/{transportadora_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transportadora(
    transportadora_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    transportadora = db.query(Transportadora).filter(Transportadora.id_transportadora == transportadora_id).first()
    if not transportadora:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transportadora not found")

    db.delete(transportadora)
    db.commit()
    return None
