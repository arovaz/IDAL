import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class SubEmpreendimento(Base):
    __tablename__ = "cad_sub_emp"
    __table_args__ = {"schema": "idal"}

    id_cad_sub = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    empreendimento_id = Column(String, ForeignKey("idal.cad_empreendimento.id_emp"), nullable=False, index=True)
    sub_empreendimento = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    enterprise = relationship("Enterprise", back_populates="sub_empreendimentos")
