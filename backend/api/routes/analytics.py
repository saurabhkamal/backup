from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from api.dependencies import AnyUser, AnalystUser, MarketerUser
from services.analytics import AnalyticsService
from schemas.analytics import BehaviorResponse, NarrativeSummaryResponse
from schemas.common import PaginatedResponse
from repositories.narratives import NarrativeRepository

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/behavior", response_model=BehaviorResponse)
async def get_behavior(
    current_user: AnalystUser,          # admin + analyst only
    db: Annotated[AsyncSession, Depends(get_db)],
    start_date: datetime | None = Query(default=None),
    end_date: datetime | None = Query(default=None),
) -> BehaviorResponse:
    return await AnalyticsService(db).get_behavior(
        current_user.org_id, start_date, end_date
    )


@router.get("/trends")
async def get_trends(
    current_user: AnalystUser,          # admin + analyst only
    db: Annotated[AsyncSession, Depends(get_db)],
    category: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    page: int = Query(default=1, ge=1),
):
    return await AnalyticsService(db).get_trends(
        current_user.org_id, category=category, limit=limit, page=page
    )


@router.get("/cohorts")
async def get_cohorts(
    current_user: AnalystUser,          # admin + analyst only
    db: Annotated[AsyncSession, Depends(get_db)],
    cohort_by: str = Query(default="week"),
    metric: str = Query(default="retention"),
):
    return await AnalyticsService(db).get_cohorts(
        current_user.org_id, cohort_by=cohort_by, metric=metric
    )


@router.get("/heatmap")
async def get_heatmap(
    current_user: AnalystUser,
    db: Annotated[AsyncSession, Depends(get_db)],
):
    return await AnalyticsService(db).get_heatmap(current_user.org_id)


@router.get("/behavior/narrative", response_model=NarrativeSummaryResponse | None)
async def get_behavior_narrative(
    current_user: AnalystUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> NarrativeSummaryResponse | None:
    """Returns the latest AI-generated behavior analysis narrative for this org."""
    row = await NarrativeRepository(db).get_latest(current_user.org_id, "behavior_analysis")
    if not row:
        return None
    return NarrativeSummaryResponse.model_validate(row)
