from typing import Optional

from pydantic import BaseModel, ConfigDict


class JustificativaBase(BaseModel):
    id_cc: Optional[str] = None
    parametro: Optional[str] = None
    dt_coleta: Optional[str] = None
    justificativa: Optional[str] = None
    status_jus: Optional[str] = None
    id_emp: Optional[str] = None
    id_aspecto: Optional[str] = None
    id_reg_parametro: Optional[str] = None


class JustificativaCreate(BaseModel):
    id_cc: Optional[str] = None
    parametro: Optional[str] = None
    dt_coleta: Optional[str] = None
    justificativa: Optional[str] = None
    id_emp: Optional[str] = None
    id_aspecto: Optional[str] = None
    id_reg_parametro: Optional[str] = None


class JustificativaUpdate(BaseModel):
    id_cc: Optional[str] = None
    parametro: Optional[str] = None
    dt_coleta: Optional[str] = None
    justificativa: Optional[str] = None
    id_emp: Optional[str] = None
    id_aspecto: Optional[str] = None
    id_reg_parametro: Optional[str] = None


class JustificativaOut(JustificativaBase):
    id_just: str

    model_config = ConfigDict(from_attributes=True)
