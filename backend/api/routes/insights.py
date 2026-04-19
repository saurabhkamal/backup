from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db, AsyncSessionLocal
from core.logging import get_logger
from api.dependencies import MarketerUser, AnalystUser
from services.insights import InsightsService
from schemas.insights import InsightResponse
from schemas.common import PaginatedResponse, JobResponse
from repositories.organizations import OrganizationRepository
from agents.orchestrator import Orchestrator

router = APIRouter(prefix="/insights", tags=["insights"])
logger = get_logger(__name__)


async def _run_orchestrator(job_id: str, org_id: str) -> None:
    """Background task — creates its own DB session so the request session is not shared."""
    async with AsyncSessionLocal() as session:
        try:
            org = await OrganizationRepository(session).get_by_id(org_id)
            org_name = org.name if org else "Unknown"
            orchestrator = Orchestrator(session, org_id, org_name)
            result = await orchestrator.run_full_analysis(job_id=job_id)
            await session.commit()
            logger.info("background_orchestrator_done", job_id=job_id, **result)
        except Exception as exc:
            await session.rollback()
            logger.error("background_orchestrator_error", job_id=job_id, error=str(exc))


@router.get("", response_model=PaginatedResponse[InsightResponse])
async def list_insights(
    current_user: MarketerUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    type: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
) -> PaginatedResponse[InsightResponse]:
    return await InsightsService(db).list_insights(
        current_user.org_id, insight_type=type, page=page, page_size=limit
    )


@router.post("/refresh", response_model=JobResponse, status_code=202)
async def refresh_insights(
    current_user: AnalystUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    background_tasks: BackgroundTasks,
) -> JobResponse:
    job = await InsightsService(db).trigger_refresh(current_user.org_id)
    background_tasks.add_task(_run_orchestrator, job.job_id, current_user.org_id)
    return job
