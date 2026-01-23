from app.db.base_class import Base

# Import models to register them with the metadata
from app.models.user import User  # noqa: F401
from app.models.enterprise import Enterprise  # noqa: F401
from app.models.condicionante import Condicionante  # noqa: F401
from app.models.condicionante_document import CondicionanteDocument  # noqa: F401
from app.models.sub_empreendimento import SubEmpreendimento  # noqa: F401
