from sqlalchemy import Column, Date, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class PlanoAcao(Base):
    __tablename__ = "plan_acao"
    __table_args__ = {"schema": "idal"}

    id_plan_acao = Column(Integer, primary_key=True, autoincrement=True)
    id_emp = Column(String, ForeignKey("idal.cad_empreendimento.id_emp"), nullable=False, index=True)
    assunto = Column(Text, nullable=True)
    descricao = Column(Text, nullable=True)
    responsavel = Column(Text, nullable=True)
    etapa = Column(Text, nullable=True)
    status_plan_acao = Column(Text, nullable=True)
    dt_ini_acao = Column(Date, nullable=True)
    dt_prev_acao = Column(Date, nullable=True)
    dt_conclusao = Column(Date, nullable=True)
    justificativa = Column(Text, nullable=True)
    status_jus = Column(Text, nullable=True)
    obd_plan_acao = Column(Text, nullable=True)
    id_flow_up = Column(Integer, nullable=True)
    criticidade = Column(Text, nullable=True)

    enterprise = relationship("Enterprise", back_populates="planos_acao")
    follow_ups = relationship("FollowUp", back_populates="plan_acao", cascade="all, delete-orphan")
