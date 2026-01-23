from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class CondicionanteDocumentOut(BaseModel):
    id: str
    condicionante_id: str
    file_name: str
    mime_type: Optional[str] = None
    storage_path: str
    uploaded_by_id: Optional[str] = None
    uploaded_at: datetime

    model_config = ConfigDict(from_attributes=True)
