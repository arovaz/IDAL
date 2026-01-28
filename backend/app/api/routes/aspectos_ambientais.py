from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.aspecto_amb import AspectoAmbiental
from app.models.user import User
from app.schemas.aspecto_amb import AspectoAmbientalCreate, AspectoAmbientalOut, AspectoAmbientalUpdate

router = APIRouter(prefix="/aspectos-ambientais", tags=["aspectos-ambientais"])


@router.get("/", response_model=List[AspectoAmbientalOut])
def list_aspectos_ambientais(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip: int = 0,
    limit: int = 200,
) -> List[AspectoAmbiental]:
    return db.query(AspectoAmbiental).offset(skip).limit(limit).all()


@router.post("/", response_model=AspectoAmbientalOut, status_code=status.HTTP_201_CREATED)
def create_aspecto_ambiental(
    aspecto_in: AspectoAmbientalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AspectoAmbiental:
    aspecto = AspectoAmbiental(**aspecto_in.dict())
    db.add(aspecto)
    db.commit()
    db.refresh(aspecto)
    return aspecto


@router.patch("/{aspecto_id}", response_model=AspectoAmbientalOut)
def update_aspecto_ambiental(
    aspecto_id: str,
    aspecto_in: AspectoAmbientalUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> AspectoAmbiental:
    aspecto = db.query(AspectoAmbiental).filter(AspectoAmbiental.id_aspecto == aspecto_id).first()
    if not aspecto:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Aspecto ambiental not found")

    update_data = aspecto_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(aspecto, field, value)

    db.add(aspecto)
    db.commit()
    db.refresh(aspecto)
    return aspecto


@router.delete("/{aspecto_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_aspecto_ambiental(
    aspecto_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    aspecto = db.query(AspectoAmbiental).filter(AspectoAmbiental.id_aspecto == aspecto_id).first()
    if not aspecto:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Aspecto ambiental not found")

    db.delete(aspecto)
    db.commit()
    return None
