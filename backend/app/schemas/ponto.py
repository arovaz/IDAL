from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict


class PontoBase(BaseModel):
    nome_ponto: Optional[str] = None
    data_inicio_monitoramento: Optional[date] = None
    data_fim_monitoramento: Optional[date] = None
    frequencia_coleta: Optional[int] = None
    periodicidade_relatorio: Optional[int] = None
    id_emp: str
    sub_emp_id: Optional[str] = None


class PontoCreate(PontoBase):
    pass


class PontoOut(PontoBase):
    id_ponto: str

    model_config = ConfigDict(from_attributes=True)
