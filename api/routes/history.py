from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from api.database import get_db, JobDB, UserDB
from api.models import HistoryResponse, HistoryItem
from api.auth import get_current_user
from utils.logger import get_logger

router = APIRouter(prefix="/history", tags=["History"])
logger = get_logger("routes.history")


@router.get("", response_model=HistoryResponse)
def get_history(
    page:         int            = Query(default=1,  ge=1),
    page_size:    int            = Query(default=10, ge=1, le=50),
    status:       Optional[str]  = Query(default=None),
    current_user: UserDB         = Depends(get_current_user),
    db:           Session        = Depends(get_db)
):
    """Get paginated analysis history for the current user."""
    query = db.query(JobDB).filter(JobDB.user_id == current_user.id)

    if status:
        query = query.filter(JobDB.status == status)

    total = query.count()
    jobs  = (
        query
        .order_by(JobDB.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = [
        HistoryItem(
            job_id         = job.id,
            startup        = job.startup,
            sector         = job.sector,
            stage          = job.stage,
            status         = job.status,
            created_at     = str(job.created_at),
            completed_at   = str(job.completed_at) if job.completed_at else None,
            recommendation = job.recommendation or None,
            score          = job.score or None,
            total_tokens   = job.total_tokens or None,
        )
        for job in jobs
    ]

    logger.info(f"History fetched — user: {current_user.email} total: {total}")
    return HistoryResponse(items=items, total=total)


@router.delete("/{job_id}", status_code=204)
def delete_analysis(
    job_id:       str,
    current_user: UserDB  = Depends(get_current_user),
    db:           Session = Depends(get_db)
):
    """Delete a specific analysis from history."""
    job = db.query(JobDB).filter(
        JobDB.id      == job_id,
        JobDB.user_id == current_user.id
    ).first()

    if job:
        db.delete(job)
        db.commit()