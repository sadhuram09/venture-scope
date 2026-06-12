from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.database import init_db
from api.routes import auth, analyze, history
from rag.memo_builder import ensure_db_ready
from utils.logger import get_logger

logger = get_logger("main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("VentureScope API starting up...")
    init_db()
    db_stats = ensure_db_ready()
    logger.info(f"RAG ready — {db_stats['total_documents']} comparable deals loaded")
    logger.info("VentureScope API ready")
    yield
    # Shutdown
    logger.info("VentureScope API shutting down...")


app = FastAPI(
    title       = "VentureScope API",
    description = "AI-powered venture capital due diligence platform",
    version     = "1.0.0",
    lifespan    = lifespan,
)

# ── CORS — allow React frontend to talk to this API ─────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins     = ["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ── Routes ───────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(analyze.router)
app.include_router(history.router)


@app.get("/", tags=["Health"])
def root():
    return {
        "service": "VentureScope API",
        "version": "1.0.0",
        "status":  "running",
        "docs":    "/docs",
    }


@app.get("/health", tags=["Health"])
def health():
    return {"status": "healthy"}