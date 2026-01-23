from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/laudos", tags=["laudos"])


@router.post("/upload")
def upload_laudo() -> None:
    raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Not implemented")


@router.post("/process/{laudo_id}")
def process_laudo(laudo_id: str) -> None:
    raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Not implemented")
