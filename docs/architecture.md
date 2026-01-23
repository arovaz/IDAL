# Architecture

## High-level components
- Web UI (React + Vite)
- API (FastAPI)
- Database (PostgreSQL; SQLite for local dev)
- Background jobs (Airflow for laudo processing)
- File storage (local for dev; SharePoint for laudos; object storage later)
- Notifications (email; future push)

## Data flow (laudo processing)
1) User uploads laudo or laudo lands in SharePoint.
2) Airflow pipeline reads PDF/Excel, extracts parameters and results.
3) Results are persisted to resultado_laudos and compared to cad_parametro/reg_parametro.
4) Out-of-range results create justificativa records and alerts.

## Auth and access
- Email/password with JWT for API access.
- Microsoft SSO placeholder for future Azure AD integration.
- Roles: admin, user (expand later).

## Deployment (target)
- Containerized services (API + worker + web).
- PostgreSQL managed service.
- Centralized logging and metrics.
