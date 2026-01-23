from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict


class EnterpriseBase(BaseModel):
    id_cc: Optional[str] = None
    nome_emp: str
    nome_emprecodigo: Optional[str] = None
    sub_empreendimento: Optional[str] = None
    num_processo: Optional[str] = None
    num_certificado_licenca: Optional[str] = None
    data_concessao_licenca: Optional[date] = None
    validade_licenca: Optional[int] = None
    num_processo_sei: Optional[str] = None
    data_renovacao: Optional[date] = None
    numero_renovacao: Optional[float] = None
    foi_renovado: Optional[str] = None
    data_vencimento_licenca: Optional[date] = None
    uf: Optional[str] = None


class EnterpriseCreate(EnterpriseBase):
    pass


class EnterpriseUpdate(BaseModel):
    id_cc: Optional[str] = None
    nome_emp: Optional[str] = None
    nome_emprecodigo: Optional[str] = None
    sub_empreendimento: Optional[str] = None
    num_processo: Optional[str] = None
    num_certificado_licenca: Optional[str] = None
    data_concessao_licenca: Optional[date] = None
    validade_licenca: Optional[int] = None
    num_processo_sei: Optional[str] = None
    data_renovacao: Optional[date] = None
    numero_renovacao: Optional[float] = None
    foi_renovado: Optional[str] = None
    data_vencimento_licenca: Optional[date] = None
    uf: Optional[str] = None


class EnterpriseOut(EnterpriseBase):
    id_emp: str

    model_config = ConfigDict(from_attributes=True)
