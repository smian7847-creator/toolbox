"""Activity event intake for the platform-wide admin portal.

* POST /events/ingest - server-to-server (media-api). Requires X-Internal-Token
  matching INTERNAL_EVENTS_TOKEN. Accepts any project/event type.
* POST /events/track  - public browser beacon. Only a small allow-list of
  harmless event types is accepted, and IP/user agent come from the request,
  never from the body.
"""

from __future__ import annotations

import hmac
import json
from datetime import datetime, timezone
from typing import Any

import structlog
from fastapi import APIRouter, Header, HTTPException, Request, status
from pydantic import BaseModel, Field

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.models.platform_event import PROJECTS
from app.services.platform_events import build_event, client_ip, record_event

log = structlog.get_logger(__name__)
router = APIRouter()

# Browser events per project. Anything else sent to /track is ignored.
PUBLIC_EVENT_TYPES: dict[str, set[str]] = {
    "hub": {"page_view", "tool_opened"},
    "docs": {"page_view", "tool_opened"},
    "media": {"page_view"},
    "qr": {"page_view", "qr_downloaded", "qr_copied"},
}
MAX_BEACON_BYTES = 8192


class IngestEvent(BaseModel):
    project: str = Field(..., max_length=16)
    event_type: str = Field(..., max_length=64)
    status: str | None = Field(None, max_length=16)
    actor_email: str | None = Field(None, max_length=320)
    user_ref: str | None = Field(None, max_length=64)
    visitor_id: str | None = Field(None, max_length=64)
    path: str | None = Field(None, max_length=512)
    ip_address: str | None = Field(None, max_length=45)
    user_agent: str | None = Field(None, max_length=512)
    metadata: dict[str, Any] | None = None
    occurred_at: datetime | None = None


class IngestBatch(BaseModel):
    events: list[IngestEvent] = Field(..., min_length=1, max_length=100)


@router.post("/ingest", status_code=status.HTTP_202_ACCEPTED, include_in_schema=False)
async def ingest_events(
    batch: IngestBatch,
    x_internal_token: str | None = Header(default=None),
):
    expected = settings.INTERNAL_EVENTS_TOKEN
    if not expected or not x_internal_token or not hmac.compare_digest(x_internal_token, expected):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid internal token.")

    now = datetime.now(timezone.utc)
    accepted = 0
    async with AsyncSessionLocal() as session:
        for item in batch.events:
            if item.project not in PROJECTS:
                continue
            occurred = item.occurred_at
            # Reject clock skew beyond a day; fall back to the receive time
            if occurred is None or abs((now - occurred).total_seconds()) > 86400:
                occurred = now
            session.add(
                build_event(
                    project=item.project,
                    event_type=item.event_type,
                    status=item.status,
                    actor_email=item.actor_email,
                    user_ref=item.user_ref,
                    visitor_id=item.visitor_id,
                    path=item.path,
                    ip_address=item.ip_address,
                    user_agent=item.user_agent,
                    metadata=item.metadata,
                    created_at=occurred,
                )
            )
            accepted += 1
        await session.commit()
    return {"accepted": accepted}


@router.post("/track", status_code=status.HTTP_204_NO_CONTENT, include_in_schema=False)
async def track_browser_event(request: Request):
    # navigator.sendBeacon may send text/plain, so parse the raw body ourselves
    body = await request.body()
    if len(body) > MAX_BEACON_BYTES:
        return None
    try:
        payload = json.loads(body or b"{}")
    except ValueError:
        return None
    if not isinstance(payload, dict):
        return None

    project = payload.get("project")
    event_type = payload.get("event_type")
    if project not in PUBLIC_EVENT_TYPES or event_type not in PUBLIC_EVENT_TYPES[project]:
        return None

    await record_event(
        project=project,
        event_type=event_type,
        visitor_id=payload.get("visitor_id"),
        path=payload.get("path"),
        ip_address=client_ip(request),
        user_agent=request.headers.get("user-agent"),
        metadata=payload.get("metadata") if isinstance(payload.get("metadata"), dict) else None,
    )
    return None
