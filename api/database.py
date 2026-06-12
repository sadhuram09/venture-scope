import os
import json
from datetime import datetime
from sqlalchemy import (
    create_engine, Column, String, Integer,
    Float, Text, DateTime, ForeignKey
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from utils.logger import get_logger

logger = get_logger("database")

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data", "venturescope.db")
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ─── MODELS ──────────────────────────────────────────────────────
class UserDB(Base):
    __tablename__ = "users"

    id         = Column(String, primary_key=True)
    email      = Column(String, unique=True, nullable=False, index=True)
    name       = Column(String, nullable=False)
    hashed_pw  = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active  = Column(Integer, default=1)


class JobDB(Base):
    __tablename__ = "jobs"

    id           = Column(String, primary_key=True)
    user_id      = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    startup      = Column(String, nullable=False)
    sector       = Column(String, default="Unknown")
    stage        = Column(String, default="Unknown")
    description  = Column(Text, default="")
    status       = Column(String, default="queued")   # queued|running|completed|failed
    progress     = Column(Integer, default=0)
    message      = Column(String, default="")
    created_at   = Column(DateTime, default=datetime.utcnow)
    started_at   = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    # Results stored as JSON
    result_json      = Column(Text, nullable=True)
    elapsed_seconds  = Column(Float, default=0)
    total_tokens     = Column(Integer, default=0)
    critic_verdict   = Column(String, default="")
    recommendation   = Column(String, default="")
    score            = Column(Float, default=0)
    error_message    = Column(Text, nullable=True)


def init_db():
    Base.metadata.create_all(bind=engine)
    logger.info(f"Database initialized at: {DB_PATH}")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ─── HELPERS ─────────────────────────────────────────────────────
def save_job_result(db: Session, job_id: str, output: dict):
    job = db.query(JobDB).filter(JobDB.id == job_id).first()
    if not job:
        return

    job.status       = "completed"
    job.progress     = 100
    job.message      = "Analysis complete"
    job.completed_at = datetime.utcnow()
    job.result_json  = json.dumps(output, default=str)
    job.elapsed_seconds = output.get("elapsed_seconds", 0)
    job.total_tokens    = output.get("total_tokens", 0)

    critic = output.get("critic", {})
    rec    = output.get("reconciler", {})

    job.critic_verdict = critic.get("verdict", "UNKNOWN") if critic else "UNKNOWN"
    job.recommendation = rec.get("recommendation", "UNKNOWN") if rec else "UNKNOWN"
    job.score          = rec.get("score", 0) if rec else 0

    db.commit()
    logger.info(f"Job {job_id} result saved")


def fail_job(db: Session, job_id: str, error: str):
    job = db.query(JobDB).filter(JobDB.id == job_id).first()
    if not job:
        return
    job.status        = "failed"
    job.message       = "Analysis failed"
    job.error_message = error
    job.completed_at  = datetime.utcnow()
    db.commit()
    logger.error(f"Job {job_id} failed: {error}")