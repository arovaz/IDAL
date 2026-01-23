import uuid

from sqlalchemy import Column, Date, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Condicionante(Base):
    __tablename__ = "cad_condicionante"
    __table_args__ = {"schema": "idal"}

    id_cond = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    id_emp = Column(String, ForeignKey("idal.cad_empreendimento.id_emp"), nullable=False, index=True)
    item = Column(Text, nullable=True)
    descricao_cond = Column(Text, nullable=True)
    prazo_cond = Column(Text, nullable=True)
    ciclo_cond = Column(Text, nullable=True)
    vencimento_cond = Column(Date, nullable=True)
    data_inicio = Column(Date, nullable=True)
    obs_cond = Column(Text, nullable=True)
    tipo_cond = Column(Text, nullable=True)
    status_cond = Column(Text, nullable=True)
    fase_cond = Column(Text, nullable=True)
    tipo_entrega = Column(Text, nullable=True)
    tema = Column(Text, nullable=True)
    categoria = Column(Text, nullable=True)
    modificado_em = Column(DateTime, nullable=True)

    enterprise = relationship("Enterprise", back_populates="condicionantes")
    documents = relationship("CondicionanteDocument", back_populates="condicionante", cascade="all, delete-orphan")
