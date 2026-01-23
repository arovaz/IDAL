import uuid

from sqlalchemy import Column, ForeignKey, Integer, Numeric, String, Text, Float

from app.db.base_class import Base


class RegistroParametro(Base):
    __tablename__ = "reg_parametro"
    __table_args__ = {"schema": "idal"}

    parametro = Column(Text, nullable=False)
    classe = Column(Text, nullable=True)
    valor = Column(Float, nullable=False)
    unidade = Column(Text, nullable=False)
    sinal = Column(Text, nullable=True)
    condicao = Column(Text, nullable=True)
    valor_condicao = Column(Float, nullable=True)
    id_reg_parametro = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    tipo_parametro = Column(Text, nullable=True)
    cod_in_ibama = Column(Integer, nullable=True)
    taxa_geracao = Column(Numeric, nullable=True)
    tec_destinacao = Column(Text, nullable=True)
    qtd_gerada = Column(Numeric, nullable=True)
    qtd_armazenada = Column(Numeric, nullable=True)
    qtd_destinada = Column(Numeric, nullable=True)
    osb = Column(Text, nullable=True)
    id_aspecto = Column(String, nullable=True)
    id_parametro = Column(String, ForeignKey("idal.cad_parametro.id_parametro"), nullable=False, index=True)
    id_transportadora = Column(String, nullable=True)
    id_ponto = Column(String, ForeignKey("idal.ponto_de_coleta.id_ponto"), nullable=False, index=True)
