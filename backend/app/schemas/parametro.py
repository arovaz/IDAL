from typing import Optional

from pydantic import BaseModel, ConfigDict


class ParametroBase(BaseModel):
    parametro: Optional[str] = None
    classe: Optional[str] = None
    valor: Optional[float] = None
    unidade: Optional[str] = None
    sinal: Optional[str] = None
    condicao: Optional[str] = None
    valor_condicao: Optional[float] = None


class ParametroCreate(BaseModel):
    parametro: str
    classe: Optional[str] = None
    valor: Optional[float] = None
    unidade: Optional[str] = None
    sinal: Optional[str] = None
    condicao: Optional[str] = None
    valor_condicao: Optional[float] = None


class ParametroUpdate(BaseModel):
    parametro: Optional[str] = None
    classe: Optional[str] = None
    valor: Optional[float] = None
    unidade: Optional[str] = None
    sinal: Optional[str] = None
    condicao: Optional[str] = None
    valor_condicao: Optional[float] = None


class ParametroOut(ParametroBase):
    id_parametro: str

    model_config = ConfigDict(from_attributes=True)
