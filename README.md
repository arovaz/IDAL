# IDAL

IDAL is a web app to manage environmental condicionantes, monitoring points, parameters, and action plans. It reduces manual work and non-compliance risk by centralizing data, automating laudo analysis, and tracking deadlines.

## Scope (current)
- User auth (email/password) and Microsoft SSO placeholder
- Empreendimentos and condicionantes CRUD
- Basic file upload for condicionantes
- Foundation for plans, alerts, and laudo processing

## Architecture (target)
- Frontend: React + Vite (to be added)
- Backend: FastAPI + SQLAlchemy
- DB: PostgreSQL (SQLite for local dev)
- Background jobs: Airflow for laudo processing
- Storage: local storage for dev; SharePoint integration for laudos

## Quickstart (backend)
1) Create a venv and install deps
   - `python -m venv .venv`
   - `./.venv/Scripts/activate`
   - `pip install -r backend/requirements.txt`
2) Run the API
   - `cd backend`
   - `uvicorn app.main:app --reload`

## Docs
- `docs/requirements.md`
- `docs/architecture.md`
- `docs/data-model.md`
- `docs/roadmap.md`
- `docs/api.md`
