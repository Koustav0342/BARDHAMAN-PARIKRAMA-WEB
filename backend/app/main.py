import logging
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.admin import router as admin_router
from app.api.public import router as public_router
from app.config import get_settings
from app.database.seed import seed_database
from app.database.session import Base, SessionLocal, engine
import app.models  # noqa: F401

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("bardhaman-puja-api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        from app.models import Pandal
        if db.query(Pandal).count() == 0:
            logger.info("Empty database detected on startup — running initial seed.")
            await seed_database(db)
    yield


settings = get_settings()

app = FastAPI(
    title="Bardhaman Durga Puja Parikrama 2026 API",
    description="Backend REST API for বর্ধমানের পুজো পরিক্রমা ২০২৬",
    version="1.0.0",
    lifespan=lifespan,
)

cors_origins = settings.cors_origin_list
allow_all = "*" in cors_origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if allow_all else cors_origins,
    allow_origin_regex=None if allow_all else r"https://.*\.(onrender\.com|vercel\.app|netlify\.app)",
    allow_credentials=not allow_all,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(public_router)
app.include_router(admin_router)

uploads_root = Path(__file__).resolve().parents[1] / "uploads"
uploads_root.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_root)), name="uploads")


@app.get("/")
def root():
    return {
        "service": "Bardhaman Durga Puja Parikrama 2026 API",
        "docs": "/docs",
        "health": "/api/v1/health",
    }
