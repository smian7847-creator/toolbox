"""Platform-wide activity events from every ToolBox app (docs, media, qr, hub).

The docs API owns this table because it hosts the shared admin portal.
Other services push events to /api/v1/events/ingest; browsers send a small,
allow-listed set of events to /api/v1/events/track.
"""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, Index, JSON, String, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base

PROJECTS = ("docs", "media", "qr", "hub")


class PlatformEvent(Base):
    __tablename__ = "platform_events"
    __table_args__ = (
        Index("ix_platform_events_project_created", "project", "created_at"),
        Index("ix_platform_events_type_created", "event_type", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False, index=True
    )
    project: Mapped[str] = mapped_column(String(16), nullable=False)
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)
    # "success" / "failed" for outcomes, None for neutral events such as page views
    status: Mapped[str | None] = mapped_column(String(16))
    # Who did it: an account email when known, otherwise an anonymous visitor id
    actor_email: Mapped[str | None] = mapped_column(String(320), index=True)
    user_ref: Mapped[str | None] = mapped_column(String(64))
    visitor_id: Mapped[str | None] = mapped_column(String(64), index=True)
    path: Mapped[str | None] = mapped_column(String(512))
    ip_address: Mapped[str | None] = mapped_column(String(45))
    user_agent: Mapped[str | None] = mapped_column(String(512))
    extra_data: Mapped[dict[str, Any] | None] = mapped_column(JSON, name="metadata")
