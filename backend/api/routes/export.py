"""
Export route — generates CSV or JSON files synchronously from the database.
For large orgs this would move to an async job + S3 presigned URL pattern,
but for current scale direct streaming is sufficient.
"""
import csv
import io
import json
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from core.database import get_db
from api.dependencies import AnyUser
from core.exceptions import ForbiddenError, ValidationError

router = APIRouter(prefix="/export", tags=["export"])

_EXPORT_ROLES = ("admin", "analyst", "marketer")


@router.get("/download")
async def download_export(
    current_user: AnyUser,
    db: Annotated[AsyncSession, Depends(get_db)],
    data_type: str = Query(..., description="sales | products | customers | insights | sentiment"),
    format: str = Query(default="csv", description="csv | json"),
) -> StreamingResponse:
    """Synchronously generate and stream an export file."""
    if current_user.role not in _EXPORT_ROLES:
        raise ForbiddenError("Export requires Analyst, Marketer, or Admin role")

    if data_type not in ("sales", "products", "customers", "insights", "sentiment"):
        raise ValidationError(f"Unknown data_type: {data_type}")

    if format not in ("csv", "json"):
        raise ValidationError("format must be csv or json")

    rows = await _fetch_rows(db, current_user.org_id, data_type)

    filename = f"pulseiq_{data_type}.{format}"

    if format == "json":
        content = json.dumps(rows, default=str, indent=2)
        return StreamingResponse(
            iter([content]),
            media_type="application/json",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'},
        )

    # CSV
    if not rows:
        csv_content = ""
    else:
        buf = io.StringIO()
        writer = csv.DictWriter(buf, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
        csv_content = buf.getvalue()

    return StreamingResponse(
        iter([csv_content]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


async def _fetch_rows(session: AsyncSession, org_id: str, data_type: str) -> list[dict]:
    from sqlalchemy import select
    from models.sales import SaleData
    from models.product import Product
    from models.customer import Customer
    from models.insight import Insight
    from models.sentiment import SentimentResult
    from models.feedback import Feedback

    if data_type == "sales":
        result = await session.execute(
            select(
                SaleData.external_id,
                SaleData.amount,
                SaleData.quantity,
                SaleData.transaction_at,
            )
            .where(SaleData.organization_id == org_id)
            .order_by(SaleData.transaction_at.desc())
            .limit(5000)
        )
        return [
            {
                "transaction_id": r.external_id,
                "amount": float(r.amount),
                "quantity": r.quantity,
                "date": str(r.transaction_at)[:10],
            }
            for r in result.all()
        ]

    if data_type == "products":
        result = await session.execute(
            select(Product.external_id, Product.name, Product.category, Product.price, Product.currency)
            .where(Product.organization_id == org_id)
            .order_by(Product.name)
        )
        return [
            {"sku": r.external_id, "name": r.name, "category": r.category,
             "price": float(r.price), "currency": r.currency}
            for r in result.all()
        ]

    if data_type == "customers":
        result = await session.execute(
            select(Customer.external_id, Customer.segment)
            .where(Customer.organization_id == org_id)
            .order_by(Customer.external_id)
        )
        return [
            {"customer_id": r.external_id, "segment": r.segment}
            for r in result.all()
        ]

    if data_type == "insights":
        result = await session.execute(
            select(Insight.type, Insight.priority, Insight.title, Insight.description, Insight.generated_at)
            .where(Insight.organization_id == org_id)
            .order_by(Insight.generated_at.desc())
        )
        return [
            {"type": r.type, "priority": r.priority, "title": r.title,
             "description": r.description, "generated_at": str(r.generated_at)[:19]}
            for r in result.all()
        ]

    if data_type == "sentiment":
        result = await session.execute(
            select(
                SentimentResult.sentiment,
                SentimentResult.score,
                SentimentResult.confidence,
                Feedback.text,
                Feedback.source,
                Feedback.submitted_at,
            )
            .join(Feedback, SentimentResult.feedback_id == Feedback.id)
            .where(SentimentResult.organization_id == org_id)
            .order_by(SentimentResult.analyzed_at.desc())
            .limit(5000)
        )
        return [
            {"sentiment": r.sentiment, "score": float(r.score),
             "confidence": float(r.confidence), "feedback_text": r.text,
             "source": r.source, "date": str(r.submitted_at)[:10]}
            for r in result.all()
        ]

    return []
