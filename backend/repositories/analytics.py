from datetime import datetime, timedelta, timezone

from sqlalchemy import select, func, case, text, extract
from sqlalchemy.ext.asyncio import AsyncSession

from models.event import ConsumerEvent
from models.sales import SaleData
from models.product import Product
from models.customer import Customer


class AnalyticsRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_funnel(
        self, org_id: str, start: datetime, end: datetime
    ) -> list[dict]:
        """Return event counts per stage within the date range."""
        result = await self.session.execute(
            select(
                ConsumerEvent.event_type,
                func.count(ConsumerEvent.id).label("count"),
            )
            .where(
                ConsumerEvent.organization_id == org_id,
                ConsumerEvent.occurred_at >= start,
                ConsumerEvent.occurred_at <= end,
                ConsumerEvent.event_type.in_(["view", "add_to_cart", "purchase"]),
            )
            .group_by(ConsumerEvent.event_type)
        )
        rows = {r.event_type: r.count for r in result.all()}
        stages = [
            ("view", rows.get("view", 0)),
            ("add_to_cart", rows.get("add_to_cart", 0)),
            ("purchase", rows.get("purchase", 0)),
        ]
        funnel = []
        for i, (stage, count) in enumerate(stages):
            prev = stages[i - 1][1] if i > 0 else count
            drop_off = round((1 - count / max(prev, 1)) * 100, 1) if i > 0 else 0.0
            funnel.append({"stage": stage, "count": count, "drop_off_pct": drop_off})
        return funnel

    async def get_cohorts(
        self, org_id: str, weeks: int = 6
    ) -> dict:
        """
        Weekly cohort retention: group customers by first-purchase week,
        then measure how many returned in each subsequent week.
        Returns { weeks: [label, ...], rows: [{cohort, size, retention: [pct, ...]}, ...] }
        """
        # Step 1: first purchase week per customer
        first_purchase = (
            select(
                SaleData.customer_id,
                func.date_trunc("week", func.min(SaleData.transaction_at)).label("cohort_week"),
            )
            .where(SaleData.organization_id == org_id)
            .group_by(SaleData.customer_id)
            .subquery("first_purchase")
        )

        # Step 2: all purchases with their week
        all_purchases = (
            select(
                SaleData.customer_id,
                func.date_trunc("week", SaleData.transaction_at).label("purchase_week"),
            )
            .where(SaleData.organization_id == org_id)
            .distinct()
            .subquery("all_purchases")
        )

        # Step 3: join and compute week offset
        cohort_join = (
            select(
                first_purchase.c.cohort_week,
                func.count(func.distinct(first_purchase.c.customer_id)).label("cohort_size"),
                (
                    func.extract(
                        "epoch",
                        all_purchases.c.purchase_week - first_purchase.c.cohort_week,
                    )
                    / (7 * 86400)
                ).label("week_offset"),
                func.count(func.distinct(all_purchases.c.customer_id)).label("retained"),
            )
            .join(
                all_purchases,
                all_purchases.c.customer_id == first_purchase.c.customer_id,
            )
            .where(
                all_purchases.c.purchase_week >= first_purchase.c.cohort_week,
                (
                    func.extract(
                        "epoch",
                        all_purchases.c.purchase_week - first_purchase.c.cohort_week,
                    )
                    / (7 * 86400)
                ) < weeks,
            )
            .group_by(
                first_purchase.c.cohort_week,
                text("week_offset"),
            )
            .order_by(first_purchase.c.cohort_week, text("week_offset"))
            .subquery("cohort_join")
        )

        result = await self.session.execute(select(cohort_join))
        raw_rows = result.all()

        # Build cohort dict
        from collections import defaultdict
        cohort_map: dict = defaultdict(lambda: {"size": 0, "weeks": {}})
        for row in raw_rows:
            key = str(row.cohort_week)[:10]  # YYYY-MM-DD
            cohort_map[key]["size"] = row.cohort_size
            cohort_map[key]["weeks"][int(row.week_offset)] = row.retained

        if not cohort_map:
            return {"weeks": [], "rows": []}

        week_labels = [f"Week {i}" for i in range(weeks)]
        rows = []
        for cohort_label in sorted(cohort_map.keys())[-6:]:  # last 6 cohorts
            entry = cohort_map[cohort_label]
            size = entry["size"]
            retention = []
            for w in range(weeks):
                retained = entry["weeks"].get(w, 0)
                retention.append(min(100.0, round(retained / max(size, 1) * 100, 1)))
            rows.append({"cohort": cohort_label, "size": size, "retention": retention})

        return {"weeks": week_labels, "rows": rows}

    async def get_heatmap(self, org_id: str) -> dict:
        """
        Activity heatmap: event counts by hour (0-23) and day of week (0=Mon…6=Sun).
        Returns { cells: [{hour, day, value}, ...], maxValue: int }
        """
        result = await self.session.execute(
            select(
                extract("hour", ConsumerEvent.occurred_at).label("hour"),
                extract("dow", ConsumerEvent.occurred_at).label("dow"),
                func.count(ConsumerEvent.id).label("count"),
            )
            .where(ConsumerEvent.organization_id == org_id)
            .group_by(text("hour"), text("dow"))
        )
        rows = result.all()
        cells = [
            {"hour": int(r.hour), "day": int(r.dow), "value": r.count}
            for r in rows
        ]
        max_value = max((c["value"] for c in cells), default=1)
        return {"cells": cells, "maxValue": max_value}

    async def get_top_products(
        self, org_id: str, start: datetime, end: datetime, limit: int = 5
    ) -> list[dict]:
        result = await self.session.execute(
            select(
                Product.id,
                Product.name,
                func.sum(SaleData.amount).label("revenue"),
                func.sum(SaleData.quantity).label("units"),
            )
            .join(SaleData, SaleData.product_id == Product.id)
            .where(
                SaleData.organization_id == org_id,
                SaleData.transaction_at >= start,
                SaleData.transaction_at <= end,
            )
            .group_by(Product.id, Product.name)
            .order_by(func.sum(SaleData.amount).desc())
            .limit(limit)
        )
        return [
            {"id": r.id, "name": r.name, "revenue": float(r.revenue or 0), "units": r.units}
            for r in result.all()
        ]

    async def get_kpi_metrics(self, org_id: str) -> list[dict]:
        """Return key KPI metrics for the dashboard."""
        from datetime import timedelta, timezone

        now = datetime.now(timezone.utc)
        start_current = now - timedelta(days=30)
        start_prev = now - timedelta(days=60)

        async def revenue(start: datetime, end: datetime) -> float:
            r = await self.session.execute(
                select(func.sum(SaleData.amount)).where(
                    SaleData.organization_id == org_id,
                    SaleData.transaction_at >= start,
                    SaleData.transaction_at <= end,
                )
            )
            return float(r.scalar_one() or 0)

        async def order_count(start: datetime, end: datetime) -> int:
            r = await self.session.execute(
                select(func.count(SaleData.id)).where(
                    SaleData.organization_id == org_id,
                    SaleData.transaction_at >= start,
                    SaleData.transaction_at <= end,
                )
            )
            return r.scalar_one() or 0

        rev_curr = await revenue(start_current, now)
        rev_prev = await revenue(start_prev, start_current)
        orders_curr = await order_count(start_current, now)
        orders_prev = await order_count(start_prev, start_current)

        def trend(curr: float, prev: float) -> tuple[str, str]:
            if prev == 0:
                return "flat", "—"
            pct = ((curr - prev) / prev) * 100
            if pct > 0:
                return "up", f"+{pct:.1f}%"
            if pct < 0:
                return "down", f"{pct:.1f}%"
            return "flat", "0%"

        rev_trend, rev_trend_val = trend(rev_curr, rev_prev)
        ord_trend, ord_trend_val = trend(orders_curr, orders_prev)

        return [
            {
                "id": "revenue",
                "label": "Revenue (30d)",
                "value": rev_curr,
                "formatted_value": f"${rev_curr:,.0f}",
                "trend": rev_trend,
                "trend_value": rev_trend_val,
            },
            {
                "id": "orders",
                "label": "Orders (30d)",
                "value": float(orders_curr),
                "formatted_value": f"{orders_curr:,}",
                "trend": ord_trend,
                "trend_value": ord_trend_val,
            },
        ]

    async def get_revenue_sparkline(self, org_id: str, days: int = 30) -> list[dict]:
        """Daily revenue totals for the last N days."""
        since = datetime.now(timezone.utc) - timedelta(days=days)
        result = await self.session.execute(
            select(
                func.date_trunc("day", SaleData.transaction_at).label("day"),
                func.sum(SaleData.amount).label("revenue"),
            )
            .where(
                SaleData.organization_id == org_id,
                SaleData.transaction_at >= since,
            )
            .group_by(text("day"))
            .order_by(text("day"))
        )
        return [
            {"day": str(r.day)[:10], "revenue": round(float(r.revenue or 0), 2)}
            for r in result.all()
        ]

    async def get_top_products_revenue(self, org_id: str, limit: int = 5) -> list[dict]:
        """Top products by total revenue (all-time for the org)."""
        now = datetime.now(timezone.utc)
        since = now - timedelta(days=30)
        result = await self.session.execute(
            select(
                Product.name,
                func.sum(SaleData.amount).label("revenue"),
                func.count(SaleData.id).label("orders"),
            )
            .join(SaleData, SaleData.product_id == Product.id)
            .where(
                SaleData.organization_id == org_id,
                SaleData.transaction_at >= since,
            )
            .group_by(Product.name)
            .order_by(func.sum(SaleData.amount).desc())
            .limit(limit)
        )
        rows = result.all()
        max_rev = float(rows[0].revenue) if rows else 1.0
        return [
            {
                "rank": i + 1,
                "name": r.name,
                "revenue": round(float(r.revenue or 0), 2),
                "orders": int(r.orders),
                "bar_pct": round(float(r.revenue or 0) / max(max_rev, 1) * 100, 1),
            }
            for i, r in enumerate(rows)
        ]

    async def get_agent_status(self, org_id: str) -> list[dict]:
        """Last-run timestamp and item count for each of the 4 AI agents."""
        from models.sentiment import SentimentResult
        from models.narrative import NarrativeSummary
        from models.trend import TrendPrediction
        from models.insight import Insight

        async def _query(model, org_col, ts_col):
            r = await self.session.execute(
                select(func.count(model.id).label("cnt"), func.max(ts_col).label("last"))
                .where(org_col == org_id)
            )
            row = r.first()
            return (int(row.cnt or 0), row.last)

        behavior_cnt, behavior_last = await _query(
            NarrativeSummary, NarrativeSummary.organization_id, NarrativeSummary.generated_at
        )
        trend_cnt, trend_last = await _query(
            TrendPrediction, TrendPrediction.organization_id, TrendPrediction.generated_at
        )
        sentiment_cnt, sentiment_last = await _query(
            SentimentResult, SentimentResult.organization_id, SentimentResult.analyzed_at
        )
        insight_cnt, insight_last = await _query(
            Insight, Insight.organization_id, Insight.generated_at
        )

        def _status(last_run) -> str:
            if last_run is None:
                return "never"
            age = (datetime.now(timezone.utc) - last_run).total_seconds()
            return "active" if age < 86400 else "idle"

        return [
            {
                "agent": "BehaviorAnalysisAgent",
                "description": "Funnel & cohort analysis",
                "model_used": "gpt-4o",
                "last_run": behavior_last,
                "item_count": behavior_cnt,
                "status": _status(behavior_last),
            },
            {
                "agent": "TrendPredictionAgent",
                "description": "Market trend forecasting",
                "model_used": "gpt-4o",
                "last_run": trend_last,
                "item_count": trend_cnt,
                "status": _status(trend_last),
            },
            {
                "agent": "SentimentAgent",
                "description": "Feedback classification",
                "model_used": "gpt-4o-mini",
                "last_run": sentiment_last,
                "item_count": sentiment_cnt,
                "status": _status(sentiment_last),
            },
            {
                "agent": "RecommendationAgent",
                "description": "Marketing recommendations",
                "model_used": "gpt-4o",
                "last_run": insight_last,
                "item_count": insight_cnt,
                "status": _status(insight_last),
            },
        ]

    async def get_activity_feed(self, org_id: str, limit: int = 8) -> list[dict]:
        """Recent AI and ingestion activity events, newest first."""
        from models.sentiment import SentimentResult
        from models.narrative import NarrativeSummary
        from models.trend import TrendPrediction
        from models.insight import Insight
        import uuid

        events: list[dict] = []

        # Narrative summaries (behavior analysis runs)
        r = await self.session.execute(
            select(NarrativeSummary.generated_at, NarrativeSummary.type)
            .where(NarrativeSummary.organization_id == org_id)
            .order_by(NarrativeSummary.generated_at.desc())
            .limit(3)
        )
        for row in r.all():
            events.append({
                "id": str(uuid.uuid4()),
                "agent": "BehaviorAnalysisAgent",
                "description": "Completed behavior analysis — funnel, cohorts, and bottleneck detection",
                "timestamp": row.generated_at,
                "icon": "behavior",
            })

        # Trend predictions (batch by day)
        r = await self.session.execute(
            select(
                func.date_trunc("hour", TrendPrediction.generated_at).label("batch"),
                func.count(TrendPrediction.id).label("cnt"),
            )
            .where(TrendPrediction.organization_id == org_id)
            .group_by(text("batch"))
            .order_by(text("batch desc"))
            .limit(3)
        )
        for row in r.all():
            events.append({
                "id": str(uuid.uuid4()),
                "agent": "TrendPredictionAgent",
                "description": f"Identified {row.cnt} emerging market trend{'s' if row.cnt != 1 else ''}",
                "timestamp": row.batch,
                "icon": "trend",
            })

        # Sentiment classification batches
        r = await self.session.execute(
            select(
                func.date_trunc("hour", SentimentResult.analyzed_at).label("batch"),
                func.count(SentimentResult.id).label("cnt"),
            )
            .where(SentimentResult.organization_id == org_id)
            .group_by(text("batch"))
            .order_by(text("batch desc"))
            .limit(3)
        )
        for row in r.all():
            events.append({
                "id": str(uuid.uuid4()),
                "agent": "SentimentAgent",
                "description": f"Classified {row.cnt} customer feedback item{'s' if row.cnt != 1 else ''} for sentiment",
                "timestamp": row.batch,
                "icon": "sentiment",
            })

        # Recommendations
        r = await self.session.execute(
            select(
                func.date_trunc("hour", Insight.generated_at).label("batch"),
                func.count(Insight.id).label("cnt"),
            )
            .where(Insight.organization_id == org_id)
            .group_by(text("batch"))
            .order_by(text("batch desc"))
            .limit(3)
        )
        for row in r.all():
            events.append({
                "id": str(uuid.uuid4()),
                "agent": "RecommendationAgent",
                "description": f"Generated {row.cnt} prioritised marketing recommendation{'s' if row.cnt != 1 else ''}",
                "timestamp": row.batch,
                "icon": "recommendation",
            })

        # Sort all events newest first, return top N
        events.sort(key=lambda e: e["timestamp"] or datetime.min.replace(tzinfo=timezone.utc), reverse=True)
        return events[:limit]
