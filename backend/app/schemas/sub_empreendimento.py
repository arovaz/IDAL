from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class SubEmpreendimentoBase(BaseModel):
    empreendimento_id: str
    sub_empreendimento: str


class SubEmpreendimentoCreate(SubEmpreendimentoBase):
    pass


class SubEmpreendimentoUpdate(BaseModel):
    sub_empreendimento: Optional[str] = None


class SubEmpreendimentoOut(SubEmpreendimentoBase):
    id_cad_sub: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
