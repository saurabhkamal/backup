from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from models.narrative import NarrativeSummary
from .base import BaseRepository


class NarrativeRepository(BaseRepository[NarrativeSummary]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(NarrativeSummary, session)

    async def get_latest(self, org_id: str, type_: str) -> NarrativeSummary | None:
        result = await self.session.execute(
            select(NarrativeSummary)
            .where(
                NarrativeSummary.organization_id == org_id,
                NarrativeSummary.type == type_,
            )
            .order_by(NarrativeSummary.generated_at.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()
