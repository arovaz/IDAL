from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/planos", tags=["planos"])


@router.get("/")
def list_planos() -> None:
    raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Not implemented")


@router.post("/")
def create_plano() -> None:
    raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Not implemented")
