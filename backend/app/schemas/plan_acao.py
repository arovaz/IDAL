from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict


class PlanAcaoBase(BaseModel):
    id_emp: str
    assunto: str
    responsavel: str
    status_plan_acao: str
    dt_ini_acao: date
    descricao: Optional[str] = None
    etapa: Optional[str] = None
    dt_prev_acao: Optional[date] = None
    dt_conclusao: Optional[date] = None
    justificativa: Optional[str] = None
    status_jus: Optional[str] = None
    obd_plan_acao: Optional[str] = None
    id_flow_up: Optional[int] = None
    criticidade: Optional[str] = None


class PlanAcaoCreate(PlanAcaoBase):
    pass


class PlanAcaoUpdate(BaseModel):
    id_emp: Optional[str] = None
    assunto: Optional[str] = None
    responsavel: Optional[str] = None
    status_plan_acao: Optional[str] = None
    dt_ini_acao: Optional[date] = None
    descricao: Optional[str] = None
    etapa: Optional[str] = None
    dt_prev_acao: Optional[date] = None
    dt_conclusao: Optional[date] = None
    justificativa: Optional[str] = None
    status_jus: Optional[str] = None
    obd_plan_acao: Optional[str] = None
    id_flow_up: Optional[int] = None
    criticidade: Optional[str] = None


class PlanAcaoOut(PlanAcaoBase):
    id_plan_acao: int

    model_config = ConfigDict(from_attributes=True)
