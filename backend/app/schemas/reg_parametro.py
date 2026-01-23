from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class RegParametroCreate(BaseModel):
    id_ponto: str
    parametro_ids: List[str]


class RegParametroOut(BaseModel):
    id_reg_parametro: str
    id_ponto: str
    id_parametro: str
    parametro: str
    classe: Optional[str] = None
    valor: float
    unidade: str

    model_config = ConfigDict(from_attributes=True)
