from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class CondicionanteBase(BaseModel):
    id_emp: str
    item: Optional[str] = None
    descricao_cond: Optional[str] = None
    prazo_cond: Optional[str] = None
    ciclo_cond: Optional[str] = None
    vencimento_cond: Optional[date] = None
    data_inicio: Optional[date] = None
    obs_cond: Optional[str] = None
    tipo_cond: Optional[str] = None
    status_cond: Optional[str] = None
    fase_cond: Optional[str] = None
    tipo_entrega: Optional[str] = None
    tema: Optional[str] = None
    categoria: Optional[str] = None
    modificado_em: Optional[datetime] = None


class CondicionanteCreate(CondicionanteBase):
    pass


class CondicionanteUpdate(BaseModel):
    item: Optional[str] = None
    descricao_cond: Optional[str] = None
    prazo_cond: Optional[str] = None
    ciclo_cond: Optional[str] = None
    vencimento_cond: Optional[date] = None
    data_inicio: Optional[date] = None
    obs_cond: Optional[str] = None
    tipo_cond: Optional[str] = None
    status_cond: Optional[str] = None
    fase_cond: Optional[str] = None
    tipo_entrega: Optional[str] = None
    tema: Optional[str] = None
    categoria: Optional[str] = None
    modificado_em: Optional[datetime] = None


class CondicionanteOut(CondicionanteBase):
    id_cond: str

    model_config = ConfigDict(from_attributes=True)
