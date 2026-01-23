from fastapi import APIRouter, HTTPException, status

router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("/")
def list_alerts() -> None:
    raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Not implemented")
