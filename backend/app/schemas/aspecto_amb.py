from typing import Optional

from pydantic import BaseModel, ConfigDict


class AspectoAmbientalBase(BaseModel):
    aspecto_ambiental: Optional[str] = None
    modificado_em: Optional[str] = None


class AspectoAmbientalCreate(BaseModel):
    aspecto_ambiental: str


class AspectoAmbientalUpdate(BaseModel):
    aspecto_ambiental: Optional[str] = None


class AspectoAmbientalOut(AspectoAmbientalBase):
    id_aspecto: str

    model_config = ConfigDict(from_attributes=True)
