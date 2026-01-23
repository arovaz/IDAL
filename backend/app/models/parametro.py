import uuid

from sqlalchemy import Column, Float, String, Text

from app.db.base_class import Base


class Parametro(Base):
    __tablename__ = "cad_parametro"
    __table_args__ = {"schema": "idal"}

    id_parametro = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    parametro = Column(Text, nullable=True)
    classe = Column(Text, nullable=True)
    valor = Column(Float, nullable=True)
    unidade = Column(Text, nullable=True)
    sinal = Column(Text, nullable=True)
    condicao = Column(Text, nullable=True)
    valor_condicao = Column(Float, nullable=True)
