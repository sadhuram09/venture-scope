import uuid
import threading
from datetime import datetime
from sqlalchemy.orm import Session

from api.database import SessionLocal, JobDB, save_job_result, fail_job
from agents.orchestrator import run_all_agents
from utils.validator import validate_startup_context
from utils.logger import get_logger

logger = get_logger("job_queue")

# In-memory progress tracker (job_id -> progress info)
_progress = {}
_lock     = threading.Lock()


def update_progress(job_id: str, progress: int, message: str):
    with _lock:
        _progress[job_id] = {"progress": progress, "message": message}

    db = SessionLocal()
    try:
        job = db.query(JobDB).filter(JobDB.id == job_id).first()
        if job:
            job.progress = progress
            job.message  = message
            db.commit()
    finally:
        db.close()


def get_progress(job_id: str) -> dict:
    with _lock:
        return _progress.get(job_id, {"progress": 0, "message": ""})


def run_job(job_id: str, startup_context: dict):
    """Runs in a background thread."""
    db = SessionLocal()

    try:
        # Mark as running
        job            = db.query(JobDB).filter(JobDB.id == job_id).first()
        job.status     = "running"
        job.started_at = datetime.utcnow()
        job.progress   = 5
        job.message    = "Starting analysis..."
        db.commit()
        db.close()

        logger.info(f"Job {job_id} started for: {startup_context['name']}")
        update_progress(job_id, 10, "Launching research agents...")

        # Monkey-patch orchestrator progress updates
        def progress_callback(stage: str, pct: int):
            update_progress(job_id, pct, stage)

        output = run_all_agents(startup_context, progress_callback=progress_callback)

        update_progress(job_id, 95, "Saving results...")

        db = SessionLocal()
        save_job_result(db, job_id, output)
        db.close()

        update_progress(job_id, 100, "Complete")
        logger.info(f"Job {job_id} completed successfully")

    except Exception as e:
        logger.error(f"Job {job_id} failed: {e}")
        db = SessionLocal()
        fail_job(db, job_id, str(e))
        db.close()
        update_progress(job_id, 0, f"Failed: {str(e)}")


def submit_job(
    user_id: str,
    startup_name: str,
    sector: str,
    stage: str,
    description: str,
    db: Session
) -> str:
    """Create a job record and fire background thread."""
    job_id = str(uuid.uuid4())

    context = validate_startup_context({
        "name":        startup_name,
        "sector":      sector,
        "stage":       stage,
        "description": description,
    })

    job = JobDB(
        id          = job_id,
        user_id     = user_id,
        startup     = context["name"],
        sector      = context["sector"],
        stage       = context["stage"],
        description = context["description"],
        status      = "queued",
        progress    = 0,
        message     = "Queued",
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    thread = threading.Thread(
        target=run_job,
        args=(job_id, context),
        daemon=True
    )
    thread.start()

    logger.info(f"Job {job_id} queued for: {startup_name}")
    return job_id