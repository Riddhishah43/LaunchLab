import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from analyzer import analyze_startup_idea
from auth import get_current_user
from config import settings
from database import init_db
from models import User
from routers.auth_router import router as auth_router
from routers.community_router import router as community_router
from routers.ideas_router import router as ideas_router
from schemas import AnalyzeRequest

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if not settings.DEBUG and settings.JWT_SECRET == "dev-insecure-secret-change-in-production":
        logger.warning("JWT_SECRET is using the insecure development default in non-debug mode.")
    init_db()
    yield


app = FastAPI(title=settings.APP_NAME, version=settings.APP_VERSION, lifespan=lifespan)

ALLOWED_ORIGINS = list(
    dict.fromkeys(
        [
            "https://rs-startuplaunch.vercel.app",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            *settings.ALLOWED_ORIGINS_LIST,
        ]
    )
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(ideas_router)
app.include_router(community_router)


@app.get("/")
async def root():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}


@app.post("/analyze")
async def analyze_idea(
    payload: AnalyzeRequest,
    _current_user: User = Depends(get_current_user),
):
    idea_text = payload.idea.strip()
    if not idea_text:
        raise HTTPException(status_code=400, detail="Startup idea cannot be empty.")

    return await analyze_startup_idea(
        idea=idea_text,
        industry=payload.industry,
        target_audience=payload.target_audience,
        country=payload.country,
    )
