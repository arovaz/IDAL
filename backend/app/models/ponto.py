import uuid

from sqlalchemy import Column, Date, ForeignKey, Integer, String, Text

from app.db.base_class import Base


class PontoColeta(Base):
    __tablename__ = "ponto_de_coleta"
    __table_args__ = {"schema": "idal"}

    id_ponto = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    nome_ponto = Column(Text, nullable=True)
    data_inicio_monitoramento = Column(Date, nullable=True)
    data_fim_monitoramento = Column(Date, nullable=True)
    frequencia_coleta = Column(Integer, nullable=True)
    periodicidade_relatorio = Column(Integer, nullable=True)
    id_emp = Column(String, ForeignKey("idal.cad_empreendimento.id_emp"), nullable=False, index=True)
    sub_emp_id = Column(String, ForeignKey("idal.cad_sub_emp.id_cad_sub"), nullable=True)
