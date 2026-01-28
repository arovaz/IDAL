import uuid

from sqlalchemy import Column, Date, String, Text

from app.db.base_class import Base


class Justificativa(Base):
    __tablename__ = "justificativa"
    __table_args__ = {"schema": "idal"}

    id_cc = Column(Text, nullable=True)
    parametro = Column(Text, nullable=True)
    dt_coleta = Column(Date, nullable=True)
    justificativa = Column(Text, nullable=True)
    status_jus = Column(Text, nullable=True)
    id_emp = Column(String, nullable=True)
    id_aspecto = Column(String, nullable=True)
    id_reg_parametro = Column(String, nullable=True)
    id_just = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
