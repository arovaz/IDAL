from typing import Optional

from pydantic import BaseModel, ConfigDict


class ParametroOut(BaseModel):
    id_parametro: str
    parametro: Optional[str] = None
    classe: Optional[str] = None
    valor: Optional[float] = None
    unidade: Optional[str] = None
    sinal: Optional[str] = None
    condicao: Optional[str] = None
    valor_condicao: Optional[float] = None

    model_config = ConfigDict(from_attributes=True)
