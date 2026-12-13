"""Health check and real-time visitor presence endpoint."""

import time
from fastapi import APIRouter, Request
from pydantic import BaseModel

from app.core.config import settings
from app.models.platform_event import PROJECTS
from app.services.platform_events import client_ip

router = APIRouter()

# In-memory visitor presence registry ("project:clientId" -> last seen)
_active_visitors: dict[str, dict] = {}
VISITOR_TTL_SECONDS = 45.0  # Visitors inactive for >45s are pruned
MAX_VISITORS_LIMIT = 5000   # Hard memory ceiling against dictionary bloat


def prune_and_get_visitors() -> list[dict]:
    now = time.time()
    stale_keys = [k for k, info in _active_visitors.items() if now - info.get("last_seen", 0) > VISITOR_TTL_SECONDS]
    for k in stale_keys:
        _active_visitors.pop(k, None)
    return list(_active_visitors.values())


def active_visitors_by_project() -> dict[str, int]:
    """People with a page open right now, per project and in total ("all")."""
    visitors = prune_and_get_visitors()
    counts: dict[str, int] = {"all": len({v["client_id"] for v in visitors})}
    for visitor in visitors:
        counts[visitor["project"]] = counts.get(visitor["project"], 0) + 1
    return counts


class HealthResponse(BaseModel):
    status: str
    version: str
    environment: str


class PingRequest(BaseModel):
    client_id: str | None = None
    project: str | None = None


@router.get("", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="ok",
        version=settings.VERSION,
        environment=settings.ENVIRONMENT,
    )


@router.post("/ping", status_code=204)
async def register_presence_ping(payload: PingRequest, request: Request) -> None:
    """Heartbeat every app sends while a page is open; powers "active now" in the admin."""
    client_id = (payload.client_id or f"anon_{client_ip(request) or 'unknown'}")[:64]
    project = payload.project if payload.project in PROJECTS else "docs"
    key = f"{project}:{client_id}"

    if key not in _active_visitors and len(_active_visitors) >= MAX_VISITORS_LIMIT:
        prune_and_get_visitors()
        if len(_active_visitors) >= MAX_VISITORS_LIMIT:
            # Drop the oldest entry to prevent memory exhaustion
            oldest_key = min(_active_visitors, key=lambda k: _active_visitors[k]["last_seen"])
            _active_visitors.pop(oldest_key, None)

    _active_visitors[key] = {"last_seen": time.time(), "client_id": client_id, "project": project}
