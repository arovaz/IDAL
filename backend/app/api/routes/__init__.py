from fastapi import APIRouter

from app.api.routes import (
    alerts,
    aspectos_ambientais,
    auth,
    condicionantes,
    enterprises,
    health,
    justificativas,
    laudos,
    parametros,
    plans,
    pontos,
    reg_parametros,
    sub_empreendimentos,
    transportadoras,
    users,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(enterprises.router)
api_router.include_router(condicionantes.router)
api_router.include_router(sub_empreendimentos.router)
api_router.include_router(pontos.router)
api_router.include_router(parametros.router)
api_router.include_router(reg_parametros.router)
api_router.include_router(alerts.router)
api_router.include_router(plans.router)
api_router.include_router(laudos.router)
api_router.include_router(transportadoras.router)
api_router.include_router(aspectos_ambientais.router)
api_router.include_router(justificativas.router)
