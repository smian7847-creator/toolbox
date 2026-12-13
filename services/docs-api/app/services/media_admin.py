"""Server-to-server client for the media API's internal admin routes.

Read helpers return None when the media API cannot be reached, so the admin
portal still works for the other projects and can say what is missing.
"""

from __future__ import annotations

from typing import Any
from urllib.parse import quote

import httpx
import structlog
from fastapi import HTTPException

from app.core.config import settings

log = structlog.get_logger(__name__)


async def _call(method: str, path: str, **kwargs: Any) -> httpx.Response:
    async with httpx.AsyncClient(base_url=settings.MEDIA_API_URL, timeout=5.0) as client:
        return await client.request(
            method,
            f"/api/internal{path}",
            headers={"X-Internal-Token": settings.INTERNAL_EVENTS_TOKEN},
            **kwargs,
        )


def _configured() -> bool:
    return bool(settings.MEDIA_API_URL and settings.INTERNAL_EVENTS_TOKEN)


async def _read(method: str, path: str, **kwargs: Any) -> Any | None:
    if not _configured():
        return None
    try:
        response = await _call(method, path, **kwargs)
        response.raise_for_status()
        return response.json()
    except (httpx.HTTPError, ValueError) as exc:
        log.warning("media_admin_read_failed", path=path, error=str(exc))
        return None


async def job_details(job_ids: list[str]) -> dict[str, dict[str, Any]] | None:
    """Live state of jobs the media API still holds (it keeps them for 24 hours)."""
    if not job_ids:
        return {}
    data = await _read("POST", "/jobs/lookup", json={"ids": job_ids})
    return None if data is None else {job["id"]: job for job in data["items"]}


async def list_users(q: str | None, limit: int) -> dict[str, Any] | None:
    params: dict[str, Any] = {"limit": limit}
    if q:
        params["q"] = q
    return await _read("GET", "/users", params=params)


async def act(method: str, path: str, item_id: str, suffix: str = "") -> None:
    """Change something in the media API, turning its errors into ours."""
    if not _configured():
        raise HTTPException(status_code=503, detail="The Media Downloader API is not connected.")
    try:
        response = await _call(method, f"{path}/{quote(item_id, safe='')}{suffix}")
    except httpx.HTTPError as exc:
        log.warning("media_admin_action_failed", path=path, error=str(exc))
        raise HTTPException(status_code=502, detail="The Media Downloader API did not answer.") from exc
    if response.status_code >= 400:
        try:
            message = response.json().get("message")
        except ValueError:
            message = None
        status = response.status_code if response.status_code in (404, 409) else 502
        raise HTTPException(status_code=status, detail=message or "The Media Downloader API refused the request.")
