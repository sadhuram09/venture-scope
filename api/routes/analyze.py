import json
from fastapi import APIRouter, Depends, HTTPException, status
from api.database import get_db, JobDB, UserDB
from sqlalchemy.orm import Session

from api.database import get_db, JobDB
from api.models import AnalyzeRequest, JobStatusResponse, AnalysisResult
from api.auth import get_current_user
from api.job_queue import submit_job, get_progress
from api.database import UserDB
from utils.logger import get_logger

router = APIRouter(prefix="/analyze", tags=["Analysis"])
logger = get_logger("routes.analyze")


@router.post("", response_model=JobStatusResponse, status_code=202)
def submit_analysis(
    req:          AnalyzeRequest,
    current_user: UserDB  = Depends(get_current_user),
    db:           Session = Depends(get_db)
):
    """Submit a startup for AI due diligence. Returns a job_id to poll."""
    job_id = submit_job(
        user_id      = current_user.id,
        startup_name = req.startup_name,
        sector       = req.sector,
        stage        = req.stage,
        description  = req.description,
        db           = db,
    )

    logger.info(f"Analysis submitted — job: {job_id} startup: {req.startup_name} user: {current_user.email}")

    job = db.query(JobDB).filter(JobDB.id == job_id).first()
    return JobStatusResponse(
        job_id     = job_id,
        status     = "queued",
        startup    = req.startup_name,
        created_at = str(job.created_at) if job else "",
        progress   = 0,
        message    = "Analysis queued",
    )


@router.get("/{job_id}/status", response_model=JobStatusResponse)
def get_job_status(
    job_id:       str,
    current_user: UserDB  = Depends(get_current_user),
    db:           Session = Depends(get_db)
):
    """Poll this endpoint to track analysis progress."""
    job = db.query(JobDB).filter(
        JobDB.id      == job_id,
        JobDB.user_id == current_user.id
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    progress_info = get_progress(job_id)

    return JobStatusResponse(
        job_id       = job.id,
        status       = job.status,
        startup      = job.startup,
        created_at   = str(job.created_at),
        started_at   = str(job.started_at)   if job.started_at   else None,
        completed_at = str(job.completed_at) if job.completed_at else None,
        progress     = progress_info.get("progress", job.progress),
        message      = progress_info.get("message",  job.message),
    )


@router.get("/{job_id}/result", response_model=AnalysisResult)
def get_job_result(
    job_id:       str,
    current_user: UserDB  = Depends(get_current_user),
    db:           Session = Depends(get_db)
):
    """Get the full analysis result once status is 'completed'."""
    job = db.query(JobDB).filter(
        JobDB.id      == job_id,
        JobDB.user_id == current_user.id
    ).first()

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_425_TOO_EARLY,
            detail=f"Job is {job.status} — poll /status first"
        )

    result = json.loads(job.result_json) if job.result_json else {}

    return AnalysisResult(
        job_id          = job.id,
        startup         = job.startup,
        sector          = job.sector,
        stage           = job.stage,
        status          = job.status,
        created_at      = str(job.created_at),
        completed_at    = str(job.completed_at) if job.completed_at else None,
        elapsed_seconds = job.elapsed_seconds,
        total_tokens    = job.total_tokens,
        critic_verdict  = job.critic_verdict,
        recommendation  = job.recommendation,
        score           = job.score,
        agents          = result.get("results", {}),
        critic          = result.get("critic"),
        reconciler      = result.get("reconciler"),
    )