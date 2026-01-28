import uuid

from sqlalchemy import Column, DateTime, String

from app.db.base_class import Base


class AspectoAmbiental(Base):
    __tablename__ = "aspecto_amb"
    __table_args__ = {"schema": "idal"}

    id_aspecto = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    aspecto_ambiental = Column(String(100), nullable=True)
    modificado_em = Column(DateTime, nullable=True)
