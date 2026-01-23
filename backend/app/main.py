import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.api.routes import api_router
from app.core.config import settings
from app.core.security import get_password_hash
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.models.user import User


def create_app() -> FastAPI:
    app = FastAPI(title=settings.app_name)
    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )
    app.include_router(api_router, prefix=settings.api_prefix)

    def ensure_admin_user() -> None:
        if not settings.admin_email or not settings.admin_password:
            return
        db: Session = SessionLocal()
        try:
            user = db.query(User).filter(User.email == settings.admin_email).first()
            if user:
                user.hashed_password = get_password_hash(settings.admin_password)
                user.role = "admin"
                user.is_active = True
            else:
                user = User(
                    email=settings.admin_email,
                    hashed_password=get_password_hash(settings.admin_password),
                    full_name="Administrador do sistema",
                    title="Admin",
                    role="admin",
                    is_active=True,
                )
                db.add(user)
            db.commit()
        finally:
            db.close()

    @app.on_event("startup")
    def on_startup() -> None:
        Base.metadata.create_all(bind=engine)
        ensure_admin_user()
        os.makedirs(settings.storage_dir, exist_ok=True)

    return app


app = create_app()
