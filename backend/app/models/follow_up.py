from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class FollowUp(Base):
    __tablename__ = "follow_up"
    __table_args__ = {"schema": "idal"}

    id_acompanhamento = Column(Integer, primary_key=True, autoincrement=True)
    acompanhamento = Column(Text, nullable=True)
    dt_registro = Column(DateTime, nullable=True)
    id_plan_acao = Column(Integer, ForeignKey("idal.plan_acao.id_plan_acao"), nullable=False, index=True)

    plan_acao = relationship("PlanoAcao", back_populates="follow_ups")
