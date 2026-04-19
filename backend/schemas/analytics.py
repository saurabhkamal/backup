from datetime import datetime
from typing import Any

from pydantic import BaseModel


class FunnelStage(BaseModel):
    stage: str
    count: int
    drop_off_pct: float


class BehaviorResponse(BaseModel):
    period: dict[str, str]
    funnel: list[FunnelStage]
    cohorts: list[dict[str, Any]]
    top_products: list[dict[str, Any]]
    heatmap_url: str | None = None


class TrendItem(BaseModel):
    id: str
    title: str
    description: str
    confidence: float
    category: str | None
    signal_strength: str
    horizon_days: int | None = None
    generated_at: datetime

    model_config = {"from_attributes": True}


class TrendsResponse(BaseModel):
    generated_at: datetime
    trends: list[TrendItem]


class CohortResponse(BaseModel):
    cohort_by: str
    metric: str
    data: list[dict[str, Any]]


class NarrativeSummaryResponse(BaseModel):
    id: str
    type: str
    summary: str
    key_findings: list[str]
    bottleneck_stage: str | None
    model_used: str | None
    generated_at: datetime

    model_config = {"from_attributes": True}


class KpiMetric(BaseModel):
    id: str
    label: str
    value: float
    formatted_value: str
    trend: str
    trend_value: str


class SparklinePoint(BaseModel):
    day: str
    revenue: float


class TopProductRevenueItem(BaseModel):
    rank: int
    name: str
    revenue: float
    orders: int
    bar_pct: float


class AgentStatusItem(BaseModel):
    model_config = {"protected_namespaces": ()}

    agent: str
    description: str
    model_used: str
    last_run: datetime | None = None
    item_count: int
    status: str  # "active" | "idle" | "never"


class ActivityFeedItem(BaseModel):
    id: str
    agent: str
    description: str
    timestamp: datetime | None = None
    icon: str
