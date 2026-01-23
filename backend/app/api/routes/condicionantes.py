import os
import shutil
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.core.config import settings
from app.models.condicionante import Condicionante
from app.models.condicionante_document import CondicionanteDocument
from app.models.enterprise import Enterprise
from app.models.user import User
from app.schemas.condicionante import CondicionanteCreate, CondicionanteOut, CondicionanteUpdate
from app.schemas.condicionante_document import CondicionanteDocumentOut

router = APIRouter(prefix="/condicionantes", tags=["condicionantes"])


@router.get("/", response_model=List[CondicionanteOut])
def list_condicionantes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    id_emp: Optional[str] = Query(default=None, alias="empreendimento_id"),
    skip: int = 0,
    limit: int = 100,
) -> List[Condicionante]:
    query = db.query(Condicionante)
    if id_emp:
        query = query.filter(Condicionante.id_emp == id_emp)
    return query.offset(skip).limit(limit).all()


@router.post("/", response_model=CondicionanteOut, status_code=status.HTTP_201_CREATED)
def create_condicionante(
    condicionante_in: CondicionanteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Condicionante:
    empreendimento = db.query(Enterprise).filter(Enterprise.id_emp == condicionante_in.id_emp).first()
    if not empreendimento:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empreendimento not found")

    condicionante = Condicionante(**condicionante_in.dict())
    db.add(condicionante)
    db.commit()
    db.refresh(condicionante)
    return condicionante


@router.get("/{condicionante_id}", response_model=CondicionanteOut)
def get_condicionante(
    condicionante_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Condicionante:
    condicionante = db.query(Condicionante).filter(Condicionante.id_cond == condicionante_id).first()
    if not condicionante:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Condicionante not found")
    return condicionante


@router.patch("/{condicionante_id}", response_model=CondicionanteOut)
def update_condicionante(
    condicionante_id: str,
    condicionante_in: CondicionanteUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Condicionante:
    condicionante = db.query(Condicionante).filter(Condicionante.id_cond == condicionante_id).first()
    if not condicionante:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Condicionante not found")

    update_data = condicionante_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(condicionante, field, value)

    db.add(condicionante)
    db.commit()
    db.refresh(condicionante)
    return condicionante


@router.delete("/{condicionante_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_condicionante(
    condicionante_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    condicionante = db.query(Condicionante).filter(Condicionante.id_cond == condicionante_id).first()
    if not condicionante:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Condicionante not found")

    db.delete(condicionante)
    db.commit()
    return None


@router.post(
    "/{condicionante_id}/documents",
    response_model=CondicionanteDocumentOut,
    status_code=status.HTTP_201_CREATED,
)
def upload_condicionante_document(
    condicionante_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CondicionanteDocument:
    condicionante = db.query(Condicionante).filter(Condicionante.id_cond == condicionante_id).first()
    if not condicionante:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Condicionante not found")

    safe_name = os.path.basename(file.filename or "document")
    unique_name = f"{uuid.uuid4()}_{safe_name}"
    rel_dir = os.path.join("condicionantes", condicionante_id)
    abs_dir = os.path.join(settings.storage_dir, rel_dir)
    os.makedirs(abs_dir, exist_ok=True)

    rel_path = os.path.join(rel_dir, unique_name)
    abs_path = os.path.join(settings.storage_dir, rel_path)
    with open(abs_path, "wb") as out_file:
        shutil.copyfileobj(file.file, out_file)

    doc = CondicionanteDocument(
        condicionante_id=condicionante_id,
        file_name=safe_name,
        mime_type=file.content_type,
        storage_path=rel_path,
        uploaded_by_id=current_user.id,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)
    return doc


@router.get(
    "/{condicionante_id}/documents",
    response_model=List[CondicionanteDocumentOut],
)
def list_condicionante_documents(
    condicionante_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[CondicionanteDocument]:
    condicionante = db.query(Condicionante).filter(Condicionante.id_cond == condicionante_id).first()
    if not condicionante:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Condicionante not found")

    return (
        db.query(CondicionanteDocument)
        .filter(CondicionanteDocument.condicionante_id == condicionante_id)
        .order_by(CondicionanteDocument.uploaded_at.desc())
        .all()
    )
