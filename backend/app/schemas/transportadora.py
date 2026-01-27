from typing import Optional

from pydantic import BaseModel, ConfigDict


class TransportadoraBase(BaseModel):
    nome_trasportadora: str
    edereco: Optional[str] = None


class TransportadoraCreate(TransportadoraBase):
    pass


class TransportadoraUpdate(BaseModel):
    nome_trasportadora: Optional[str] = None
    edereco: Optional[str] = None


class TransportadoraOut(TransportadoraBase):
    id_transportadora: str

    model_config = ConfigDict(from_attributes=True)
