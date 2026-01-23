# API outline

Base: /api

## Auth
- POST /auth/register
- POST /auth/login
- GET /users/me
- PATCH /users/me

## Empreendimentos
- GET /empreendimentos
- POST /empreendimentos
- GET /empreendimentos/{id}
- PATCH /empreendimentos/{id}
- DELETE /empreendimentos/{id}

## Condicionantes
- GET /condicionantes
- POST /condicionantes
- GET /condicionantes/{id}
- PATCH /condicionantes/{id}
- DELETE /condicionantes/{id}
- POST /condicionantes/{id}/documents
- GET /condicionantes/{id}/documents

## Planos (stub)
- GET /planos
- POST /planos

## Alerts (stub)
- GET /alerts

## Laudos (stub)
- POST /laudos/upload
- POST /laudos/process/{laudo_id}
