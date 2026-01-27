import uuid

from sqlalchemy import Column, String, Text

from app.db.base_class import Base


class Transportadora(Base):
    __tablename__ = "cad_trasportadora"
    __table_args__ = {"schema": "idal"}

    id_transportadora = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    nome_trasportadora = Column(Text, nullable=True)
    edereco = Column(Text, nullable=True)
