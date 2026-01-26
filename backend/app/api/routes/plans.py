from datetime import date, datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.models.enterprise import Enterprise
from app.models.follow_up import FollowUp
from app.models.plan_acao import PlanoAcao
from app.models.user import User
from app.schemas.follow_up import FollowUpCreate, FollowUpOut
from app.schemas.plan_acao import PlanAcaoCreate, PlanAcaoOut, PlanAcaoUpdate

router = APIRouter(prefix="/planos", tags=["planos"])


@router.get("/", response_model=List[PlanAcaoOut])
def list_planos(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    id_emp: Optional[str] = Query(default=None, alias="empreendimento_id"),
    id_cc: Optional[str] = Query(default=None, alias="centro_custo"),
    assunto: Optional[str] = Query(default=None),
    status_plan_acao: Optional[str] = Query(default=None),
    dt_conclusao_inicio: Optional[date] = Query(default=None),
    dt_conclusao_fim: Optional[date] = Query(default=None),
    skip: int = 0,
    limit: int = 200,
) -> List[PlanoAcao]:
    query = db.query(PlanoAcao)
    if id_emp:
        query = query.filter(PlanoAcao.id_emp == id_emp)
    if id_cc:
        query = query.join(Enterprise).filter(Enterprise.id_cc == id_cc)
    if assunto:
        query = query.filter(PlanoAcao.assunto.ilike(f"%{assunto}%"))
    if status_plan_acao:
        query = query.filter(PlanoAcao.status_plan_acao == status_plan_acao)
    if dt_conclusao_inicio:
        query = query.filter(PlanoAcao.dt_conclusao >= dt_conclusao_inicio)
    if dt_conclusao_fim:
        query = query.filter(PlanoAcao.dt_conclusao <= dt_conclusao_fim)
    return query.order_by(PlanoAcao.id_plan_acao.desc()).offset(skip).limit(limit).all()


@router.post("/", response_model=PlanAcaoOut, status_code=status.HTTP_201_CREATED)
def create_plano(
    plan_in: PlanAcaoCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PlanoAcao:
    enterprise = db.query(Enterprise).filter(Enterprise.id_emp == plan_in.id_emp).first()
    if not enterprise:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empreendimento not found")

    payload = plan_in.dict()
    if payload.get("status_plan_acao") == "Finalizado" and not payload.get("dt_conclusao"):
        payload["dt_conclusao"] = date.today()

    plan = PlanoAcao(**payload)
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


@router.get("/{plan_id}", response_model=PlanAcaoOut)
def get_plano(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PlanoAcao:
    plan = db.query(PlanoAcao).filter(PlanoAcao.id_plan_acao == plan_id).first()
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Plano de acao not found")
    return plan


@router.patch("/{plan_id}", response_model=PlanAcaoOut)
def update_plano(
    plan_id: int,
    plan_in: PlanAcaoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> PlanoAcao:
    plan = db.query(PlanoAcao).filter(PlanoAcao.id_plan_acao == plan_id).first()
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Plano de acao not found")

    update_data = plan_in.dict(exclude_unset=True)
    if update_data.get("status_plan_acao") == "Finalizado" and not update_data.get("dt_conclusao"):
        update_data["dt_conclusao"] = date.today()
    for field, value in update_data.items():
        setattr(plan, field, value)

    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan


@router.get("/{plan_id}/follow-ups", response_model=List[FollowUpOut])
def list_follow_ups(
    plan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[FollowUp]:
    plan = db.query(PlanoAcao).filter(PlanoAcao.id_plan_acao == plan_id).first()
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Plano de acao not found")
    return (
        db.query(FollowUp)
        .filter(FollowUp.id_plan_acao == plan_id)
        .order_by(FollowUp.dt_registro.desc())
        .all()
    )


@router.post("/{plan_id}/follow-ups", response_model=FollowUpOut, status_code=status.HTTP_201_CREATED)
def create_follow_up(
    plan_id: int,
    follow_in: FollowUpCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> FollowUp:
    plan = db.query(PlanoAcao).filter(PlanoAcao.id_plan_acao == plan_id).first()
    if not plan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Plano de acao not found")

    payload = follow_in.dict()
    if not payload.get("dt_registro"):
        payload["dt_registro"] = datetime.utcnow()

    follow_up = FollowUp(id_plan_acao=plan_id, **payload)
    db.add(follow_up)
    db.commit()
    db.refresh(follow_up)
    return follow_up
