import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from config import settings


def _normalize_db_url(url: str) -> str:
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    if url.startswith("sqlite:///./"):
        if os.environ.get("VERCEL"):
            return "sqlite:////tmp/validator.db"
        rel_path = url[len("sqlite:///./") :]
        abs_path = (Path(__file__).resolve().parent / rel_path).as_posix()
        return f"sqlite:///{abs_path}"
    return url


DATABASE_URL = _normalize_db_url(settings.DATABASE_URL)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    """Yield a database session and ensure it closes after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create all database tables if they do not exist."""
    import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
