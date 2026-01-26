import uuid

from sqlalchemy import Column, Date, Integer, Numeric, String
from sqlalchemy.orm import relationship

from app.db.base_class import Base


class Enterprise(Base):
    __tablename__ = "cad_empreendimento"
    __table_args__ = {"schema": "idal"}

    id_emp = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    id_cc = Column(String, nullable=True)
    nome_emp = Column(String, nullable=True)
    nome_emprecodigo = Column(String, nullable=True)
    sub_empreendimento = Column(String, nullable=True)
    num_processo = Column(String, nullable=True)
    num_certificado_licenca = Column(String, nullable=True)
    data_concessao_licenca = Column(Date, nullable=True)
    validade_licenca = Column(Integer, nullable=True)
    num_processo_sei = Column(String, nullable=True)
    data_renovacao = Column(Date, nullable=True)
    numero_renovacao = Column(Numeric(10, 2), nullable=True)
    foi_renovado = Column(String, nullable=True)
    data_vencimento_licenca = Column(Date, nullable=True)
    uf = Column(String, nullable=True)

    condicionantes = relationship("Condicionante", back_populates="enterprise", cascade="all, delete-orphan")
    sub_empreendimentos = relationship("SubEmpreendimento", back_populates="enterprise", cascade="all, delete-orphan")
    planos_acao = relationship("PlanoAcao", back_populates="enterprise", cascade="all, delete-orphan")
