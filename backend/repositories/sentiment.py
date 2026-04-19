from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from models.sentiment import SentimentResult
from models.feedback import Feedback
from models.product import Product
from .base import BaseRepository


class SentimentRepository(BaseRepository[SentimentResult]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(SentimentResult, session)

    async def get_summary(self, org_id: str) -> dict:
        """Return counts of each sentiment label, average score, and last run metadata."""
        result = await self.session.execute(
            select(
                SentimentResult.sentiment,
                func.count(SentimentResult.id).label("count"),
                func.avg(SentimentResult.score).label("avg_score"),
            )
            .where(SentimentResult.organization_id == org_id)
            .group_by(SentimentResult.sentiment)
        )
        rows = result.all()
        total = sum(r.count for r in rows)
        summary = {r.sentiment: r.count for r in rows}
        avg_scores = {r.sentiment: float(r.avg_score or 0) for r in rows}

        positive = summary.get("positive", 0)
        neutral = summary.get("neutral", 0)
        negative = summary.get("negative", 0)
        avg = sum(avg_scores.get(k, 0) * summary.get(k, 0) for k in avg_scores) / max(total, 1)

        # Last run metadata — most recent analysis timestamp and model used
        meta = await self.session.execute(
            select(
                func.max(SentimentResult.analyzed_at).label("last_run"),
                SentimentResult.model_used,
            )
            .where(SentimentResult.organization_id == org_id)
            .group_by(SentimentResult.model_used)
            .order_by(func.max(SentimentResult.analyzed_at).desc())
            .limit(1)
        )
        meta_row = meta.first()

        return {
            "positive_pct": round(positive / max(total, 1) * 100, 1),
            "neutral_pct": round(neutral / max(total, 1) * 100, 1),
            "negative_pct": round(negative / max(total, 1) * 100, 1),
            "average_score": round(avg, 3),
            "total": total,
            "last_run": meta_row.last_run if meta_row else None,
            "model_used": meta_row.model_used if meta_row else None,
        }

    async def get_top_products(self, org_id: str, limit: int = 5) -> dict:
        """Return top positive and top negative products by review count."""
        result = await self.session.execute(
            select(
                Product.name,
                SentimentResult.sentiment,
                func.count(SentimentResult.id).label("count"),
                func.avg(SentimentResult.score).label("avg_score"),
            )
            .join(Feedback, SentimentResult.feedback_id == Feedback.id)
            .join(Product, Feedback.product_id == Product.id)
            .where(SentimentResult.organization_id == org_id)
            .group_by(Product.name, SentimentResult.sentiment)
        )
        rows = result.all()

        positive_rows = sorted(
            [{"name": r.name, "count": r.count, "avg_score": round(float(r.avg_score), 3)}
             for r in rows if r.sentiment == "positive"],
            key=lambda x: (-x["count"], -x["avg_score"]),
        )
        negative_rows = sorted(
            [{"name": r.name, "count": r.count, "avg_score": round(float(r.avg_score), 3)}
             for r in rows if r.sentiment == "negative"],
            key=lambda x: (-x["count"], x["avg_score"]),
        )
        return {"positive": positive_rows[:limit], "negative": negative_rows[:limit]}

    async def get_by_org(
        self,
        org_id: str,
        sentiment: str | None = None,
        product_id: str | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[dict], int]:
        """Return enriched sentiment rows with product info."""
        filters = [SentimentResult.organization_id == org_id]
        if sentiment:
            filters.append(SentimentResult.sentiment == sentiment)
        if product_id:
            filters.append(Feedback.product_id == product_id)

        base_q = (
            select(
                SentimentResult.id,
                SentimentResult.feedback_id,
                SentimentResult.sentiment,
                SentimentResult.score,
                SentimentResult.confidence,
                SentimentResult.analyzed_at,
                Feedback.product_id,
                Product.name.label("product_name"),
            )
            .join(Feedback, SentimentResult.feedback_id == Feedback.id)
            .outerjoin(Product, Feedback.product_id == Product.id)
            .where(*filters)
        )

        count_result = await self.session.execute(
            select(func.count()).select_from(base_q.subquery())
        )
        total = count_result.scalar() or 0

        rows_result = await self.session.execute(
            base_q.order_by(SentimentResult.analyzed_at.desc()).offset(offset).limit(limit)
        )
        rows = [dict(r._mapping) for r in rows_result.all()]
        return rows, total
