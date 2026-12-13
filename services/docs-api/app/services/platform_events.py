"""Record platform-wide activity events for the shared admin portal.

Recording must never break the action being tracked: every helper here
catches its own errors and logs them instead of raising.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any

import structlog
from fastapi import Request

from app.core.database import AsyncSessionLocal
from app.models.platform_event import PROJECTS, PlatformEvent

log = structlog.get_logger(__name__)

MAX_METADATA_BYTES = 4096
MAX_STRING = 300


def client_ip(request: Request) -> str | None:
    """Client address as seen by our own proxy (right-most X-Forwarded-For entry)."""
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[-1].strip()[:45]
    return request.client.host if request.client else None


def _clip(value: Any, limit: int) -> str | None:
    if value is None:
        return None
    text = str(value).strip()
    return text[:limit] or None


def clean_metadata(metadata: dict[str, Any] | None) -> dict[str, Any] | None:
    """Keep flat primitive values only and cap the total size."""
    if not metadata or not isinstance(metadata, dict):
        return None
    cleaned: dict[str, Any] = {}
    for key, value in list(metadata.items())[:25]:
        key = str(key)[:64]
        if value is None or isinstance(value, (bool, int, float)):
            cleaned[key] = value
        elif isinstance(value, str):
            cleaned[key] = value[:MAX_STRING]
    if len(json.dumps(cleaned)) > MAX_METADATA_BYTES:
        return {"truncated": True}
    return cleaned or None


def build_event(
    *,
    project: str,
    event_type: str,
    status: str | None = None,
    actor_email: str | None = None,
    user_ref: str | None = None,
    visitor_id: str | None = None,
    path: str | None = None,
    ip_address: str | None = None,
    user_agent: str | None = None,
    metadata: dict[str, Any] | None = None,
    created_at: datetime | None = None,
) -> PlatformEvent:
    if project not in PROJECTS:
        raise ValueError(f"unknown project {project!r}")
    event = PlatformEvent(
        project=project,
        event_type=_clip(event_type, 64) or "unknown",
        status=status if status in ("success", "failed") else None,
        actor_email=(_clip(actor_email, 320) or "").lower() or None,
        user_ref=_clip(user_ref, 64),
        visitor_id=_clip(visitor_id, 64),
        path=_clip(path, 512),
        ip_address=_clip(ip_address, 45),
        user_agent=_clip(user_agent, 512),
        extra_data=clean_metadata(metadata),
    )
    if created_at is not None:
        event.created_at = created_at
    return event


async def record_event(**kwargs: Any) -> None:
    """Insert one event in its own session so it never touches the caller's transaction."""
    try:
        async with AsyncSessionLocal() as session:
            session.add(build_event(**kwargs))
            await session.commit()
    except Exception as exc:  # pragma: no cover - tracking is best effort
        log.warning("platform_event_failed", event_type=kwargs.get("event_type"), error=str(exc))


async def record_request_event(request: Request, **kwargs: Any) -> None:
    """record_event() with IP, user agent and path taken from the request."""
    kwargs.setdefault("ip_address", client_ip(request))
    kwargs.setdefault("user_agent", request.headers.get("user-agent"))
    kwargs.setdefault("path", request.url.path)
    kwargs.setdefault("visitor_id", request.headers.get("x-visitor-id"))
    await record_event(**kwargs)


def build_job_outcome_event(job: Any) -> PlatformEvent | None:
    """Event for a docs job that just reached completed/failed (used by the Celery worker)."""
    try:
        duration = None
        if job.created_at is not None:
            started = job.created_at
            if started.tzinfo is None:
                started = started.replace(tzinfo=timezone.utc)
            duration = round((datetime.now(timezone.utc) - started).total_seconds(), 1)
        return build_event(
            project="docs",
            event_type="job_completed" if job.status == "completed" else "job_failed",
            status="success" if job.status == "completed" else "failed",
            user_ref=str(job.owner_id) if job.owner_id else None,
            metadata={
                "job_id": str(job.id),
                "tool": job.tool,
                "duration_seconds": duration,
                "output_filename": getattr(job, "output_filename", None),
                "error": (job.error_message or "")[:200] or None,
            },
        )
    except Exception as exc:  # pragma: no cover
        log.warning("job_outcome_event_failed", error=str(exc))
        return None
