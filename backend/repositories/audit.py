from datetime import datetime, timezone

from sqlalchemy import select, func, outerjoin
from sqlalchemy.ext.asyncio import AsyncSession

from models.audit import AuditLog
from models.user import User
from .base import BaseRepository


class AuditRepository(BaseRepository[AuditLog]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(AuditLog, session)

    async def log(
        self,
        org_id: str,
        action: str,
        user_id: str | None = None,
        entity_type: str | None = None,
        entity_id: str | None = None,
        ip_address: str | None = None,
        user_agent: str | None = None,
        metadata: dict | None = None,
    ) -> AuditLog:
        entry = AuditLog(
            organization_id=org_id,
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            ip_address=ip_address,
            user_agent=user_agent,
            metadata_=metadata or {},
            occurred_at=datetime.now(timezone.utc),
        )
        return await self.create(entry)

    async def get_by_org(
        self, org_id: str, offset: int = 0, limit: int = 50
    ) -> tuple[list[dict], int]:
        """Return audit log rows joined with user email, ordered newest first."""
        count_q = (
            select(func.count())
            .select_from(AuditLog)
            .where(AuditLog.organization_id == org_id)
        )
        total = (await self.session.execute(count_q)).scalar_one()

        data_q = (
            select(AuditLog, User.email.label("user_email"))
            .select_from(
                outerjoin(AuditLog, User, AuditLog.user_id == User.id)
            )
            .where(AuditLog.organization_id == org_id)
            .order_by(AuditLog.occurred_at.desc())
            .offset(offset)
            .limit(limit)
        )
        rows = (await self.session.execute(data_q)).all()

        result = []
        for row in rows:
            log_obj = row[0]
            user_email = row[1]
            result.append({
                "id": log_obj.id,
                "user_id": log_obj.user_id,
                "user_email": user_email,
                "action": log_obj.action,
                "entity_type": log_obj.entity_type,
                "entity_id": log_obj.entity_id,
                "ip_address": str(log_obj.ip_address) if log_obj.ip_address else None,
                "metadata": log_obj.metadata_,
                "occurred_at": log_obj.occurred_at,
            })
        return result, total
