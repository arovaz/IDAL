from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class FollowUpBase(BaseModel):
    acompanhamento: Optional[str] = None
    dt_registro: Optional[datetime] = None


class FollowUpCreate(FollowUpBase):
    pass


class FollowUpOut(FollowUpBase):
    id_acompanhamento: int
    id_plan_acao: int

    model_config = ConfigDict(from_attributes=True)
