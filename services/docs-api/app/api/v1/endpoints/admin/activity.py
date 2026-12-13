"""Platform activity across docs, media, QR and the hub (admin only)."""

from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.models.platform_event import PROJECTS, PlatformEvent
from app.models.user import User

router = APIRouter()

RANGES: dict[str, timedelta] = {
    "24h": timedelta(hours=24),
    "7d": timedelta(days=7),
    "30d": timedelta(days=30),
    "90d": timedelta(days=90),
}


@router.get("")
async def list_activity(
    db: AsyncSession = Depends(get_db),
    project: str | None = Query(None, description="docs, media, qr or hub"),
    event_type: str | None = Query(None, max_length=64),
    status: Literal["success", "failed"] | None = Query(None),
    q: str | None = Query(None, max_length=200, description="Email, visitor id, IP or event"),
    range: Literal["24h", "7d", "30d", "90d"] = Query("7d"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
):
    since = datetime.now(timezone.utc) - RANGES[range]
    base = [PlatformEvent.created_at >= since]
    if project in PROJECTS:
        base.append(PlatformEvent.project == project)

    # Filters that narrow the log (the summary cards ignore them)
    log_filters = list(base)
    if event_type:
        log_filters.append(PlatformEvent.event_type == event_type)
    if status:
        log_filters.append(PlatformEvent.status == status)
    if q:
        like = f"%{q.strip().lower()}%"
        log_filters.append(
            or_(
                func.lower(PlatformEvent.actor_email).like(like),
                PlatformEvent.visitor_id.like(like),
                PlatformEvent.ip_address.like(like),
                func.lower(PlatformEvent.event_type).like(like),
            )
        )

    # ── Per-project summary over the selected range ──────────────────────
    who = func.coalesce(PlatformEvent.visitor_id, PlatformEvent.actor_email, PlatformEvent.ip_address)
    summary_rows = (
        await db.execute(
            select(
                PlatformEvent.project,
                func.count().label("events"),
                func.count(func.distinct(who)).label("visitors"),
                func.count().filter(PlatformEvent.status == "failed").label("failures"),
                func.max(PlatformEvent.created_at).label("last_event_at"),
            )
            .where(PlatformEvent.created_at >= since)
            .group_by(PlatformEvent.project)
        )
    ).all()
    by_project = {row.project: row for row in summary_rows}
    projects = [
        {
            "project": name,
            "events": by_project[name].events if name in by_project else 0,
            "visitors": by_project[name].visitors if name in by_project else 0,
            "failures": by_project[name].failures if name in by_project else 0,
            "last_event_at": (
                by_project[name].last_event_at.isoformat()
                if name in by_project and by_project[name].last_event_at
                else None
            ),
        }
        for name in PROJECTS
    ]

    # ── Event type breakdown (respects the project filter) ──────────────
    type_rows = (
        await db.execute(
            select(
                PlatformEvent.project,
                PlatformEvent.event_type,
                func.count().label("count"),
                func.count().filter(PlatformEvent.status == "failed").label("failures"),
            )
            .where(and_(*base))
            .group_by(PlatformEvent.project, PlatformEvent.event_type)
            .order_by(func.count().desc())
            .limit(30)
        )
    ).all()
    event_types = [
        {"project": r.project, "event_type": r.event_type, "count": r.count, "failures": r.failures}
        for r in type_rows
    ]

    # ── Daily volume per project ─────────────────────────────────────────
    day = func.date(PlatformEvent.created_at)
    daily_rows = (
        await db.execute(
            select(day.label("day"), PlatformEvent.project, func.count().label("count"))
            .where(and_(*base))
            .group_by(day, PlatformEvent.project)
            .order_by(day)
        )
    ).all()
    daily = [{"day": str(r.day), "project": r.project, "count": r.count} for r in daily_rows]

    # ── Event log page ───────────────────────────────────────────────────
    total = (await db.execute(select(func.count()).select_from(PlatformEvent).where(and_(*log_filters)))).scalar_one()
    rows = (
        await db.execute(
            select(PlatformEvent)
            .where(and_(*log_filters))
            .order_by(PlatformEvent.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()

    # Resolve docs user ids to emails for events that only carry a user_ref
    refs = set()
    for ev in rows:
        if ev.project == "docs" and ev.user_ref and not ev.actor_email:
            try:
                refs.add(uuid.UUID(ev.user_ref))
            except ValueError:
                pass
    emails: dict[str, str] = {}
    if refs:
        for uid, email in (await db.execute(select(User.id, User.email).where(User.id.in_(refs)))).all():
            emails[str(uid)] = email

    items = [
        {
            "id": str(ev.id),
            "created_at": ev.created_at.isoformat() if ev.created_at else None,
            "project": ev.project,
            "event_type": ev.event_type,
            "status": ev.status,
            "actor_email": ev.actor_email or emails.get(ev.user_ref or ""),
            "visitor_id": ev.visitor_id,
            "path": ev.path,
            "ip_address": ev.ip_address,
            "user_agent": ev.user_agent,
            "metadata": ev.extra_data or {},
        }
        for ev in rows
    ]

    return {
        "range": range,
        "since": since.isoformat(),
        "projects": projects,
        "event_types": event_types,
        "daily": daily,
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, -(-total // page_size)),
    }
