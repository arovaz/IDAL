from app.db.base_class import Base

# Import models to register them with the metadata
from app.models.user import User  # noqa: F401
from app.models.enterprise import Enterprise  # noqa: F401
from app.models.condicionante import Condicionante  # noqa: F401
from app.models.condicionante_document import CondicionanteDocument  # noqa: F401
from app.models.sub_empreendimento import SubEmpreendimento  # noqa: F401
from app.models.parametro import Parametro  # noqa: F401
from app.models.ponto import PontoColeta  # noqa: F401
from app.models.reg_parametro import RegistroParametro  # noqa: F401
from app.models.plan_acao import PlanoAcao  # noqa: F401
from app.models.follow_up import FollowUp  # noqa: F401
from app.models.transportadora import Transportadora  # noqa: F401
from app.models.aspecto_amb import AspectoAmbiental  # noqa: F401
from app.models.justificativa import Justificativa  # noqa: F401

# SQLite não suporta schema; remove para compatibilidade
from app.core.config import settings

if settings.database_url.startswith("sqlite"):
    for table in Base.metadata.tables.values():
        table.schema = None
