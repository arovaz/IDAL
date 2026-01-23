import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, String
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class CondicionanteDocument(Base):
    __tablename__ = "condicionante_document"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    condicionante_id = Column(String, ForeignKey("idal.cad_condicionante.id_cond"), nullable=False, index=True)
    file_name = Column(String, nullable=False)
    mime_type = Column(String, nullable=True)
    storage_path = Column(String, nullable=False)
    uploaded_by_id = Column(String, ForeignKey("users.id"), nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    condicionante = relationship("Condicionante", back_populates="documents")
