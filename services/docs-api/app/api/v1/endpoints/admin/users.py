"""
Admin User Management endpoints.
Allows administrators to view, search, promote/demote, and manage all registered user accounts.
"""

from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Literal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import func, select, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, require_admin
from app.core.config import settings
from app.services import media_admin
from app.services.platform_events import record_event
from app.services.platform_stats import (
    OPERATIONS_SQL,
    TOOL_PROJECTS,
    TRAFFIC_FILTER,
    browser_from_user_agent,
    device_from_user_agent,
    rows,
)
from app.models.user import User

router = APIRouter()


def _is_primary_admin(user: User) -> bool:
    """The bootstrap admin from ADMIN_EMAIL cannot be demoted or deleted via the API."""
    primary = settings.ADMIN_EMAIL.strip().lower()
    return bool(primary) and user.email.strip().lower() == primary


class RoleUpdateRequest(BaseModel):
    role: str  # "admin" | "user"


class StatusUpdateRequest(BaseModel):
    is_active: bool


@router.get("")
async def list_admin_users(
    project: Literal["docs", "media"] | None = Query(default=None),
    q: str | None = Query(default=None, max_length=200, description="Search by email or name"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Accounts from Docs & PDF and the Media Downloader. QR Forge has no accounts."""
    search = (q or "").strip()
    # Enough of each list to fill this page once the two are merged by date
    window = page * page_size
    accounts: list[dict[str, Any]] = []
    total = 0

    if project != "media":
        query = select(User)
        if search:
            query = query.where(User.email.ilike(f"%{search}%") | User.full_name.ilike(f"%{search}%"))
        total += (await db.execute(select(func.count()).select_from(query.subquery()))).scalar_one()
        for u in (await db.execute(query.order_by(desc(User.created_at)).limit(window))).scalars():
            accounts.append(
                {
                    "project": "docs",
                    "id": str(u.id),
                    "email": u.email,
                    "name": u.full_name or u.email.split("@")[0],
                    "role": u.role,
                    "is_active": u.is_active,
                    "provider": "Google" if u.google_id else "Email",
                    "created_at": u.created_at.isoformat() if u.created_at else None,
                    "is_protected": u.id == admin_user.id or _is_primary_admin(u),
                }
            )

    media_users = None
    if project != "docs":
        media_users = await media_admin.list_users(search or None, window)
        if media_users is not None:
            total += media_users["total"]
            accounts.extend(
                {
                    "project": "media",
                    "id": u["id"],
                    "email": u["email"],
                    "name": u["name"],
                    "role": "user",
                    "is_active": True,
                    "provider": "Email",
                    "created_at": u["createdAt"],
                    "is_protected": False,
                }
                for u in media_users["items"]
            )

    accounts.sort(key=lambda u: datetime.fromisoformat((u["created_at"] or "1970-01-01T00:00:00+00:00").replace("Z", "+00:00")), reverse=True)
    items = accounts[(page - 1) * page_size : window]

    usage = {
        (r["project"], r["user_ref"]): r["n"]
        for r in await rows(
            db,
            OPERATIONS_SQL
            + """
            SELECT project, user_ref, COUNT(*) AS n FROM operations
            WHERE user_ref = ANY(CAST(:refs AS text[])) GROUP BY project, user_ref
            """,
            refs=[u["id"] for u in items],
        )
    }
    return {
        "items": [{**u, "operations": usage.get((u["project"], u["id"]), 0)} for u in items],
        "media_available": project == "docs" or media_users is not None,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, -(-total // page_size)),
    }


@router.get("/summary")
async def user_summary(days: int = Query(default=30, ge=1, le=90), db: AsyncSession = Depends(get_db)):
    """Accounts and visitors per project."""
    since = datetime.now(timezone.utc) - timedelta(days=days)
    visitors = {
        r["project"]: r["visitors"]
        for r in await rows(
            db,
            f"""
            SELECT COALESCE(project, 'all') AS project,
                   COUNT(DISTINCT COALESCE(visitor_id, ip_address)) AS visitors
            FROM platform_events WHERE {TRAFFIC_FILTER} AND created_at >= :since
            GROUP BY GROUPING SETS ((project), ())
            """,
            since=since,
        )
    }
    docs_accounts, admins = (
        await db.execute(select(func.count(User.id), func.count(User.id).filter(User.role == "admin")))
    ).one()
    media = await media_admin.list_users(None, 1)
    accounts = {"docs": docs_accounts, "media": media["total"] if media else None, "qr": 0}
    return {
        "days": days,
        "admins": admins,
        "visitors": visitors.get("all", 0),
        "projects": [
            {"project": name, "accounts": accounts[name], "visitors": visitors.get(name, 0)}
            for name in TOOL_PROJECTS
        ],
    }


@router.get("/visitors")
async def list_visitors(
    project: Literal["docs", "media", "qr", "hub"] | None = Query(default=None),
    days: int = Query(default=30, ge=1, le=90),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """People without an account, one row per browser."""
    since = datetime.now(timezone.utc) - timedelta(days=days)
    params: dict[str, Any] = {"since": since}
    having = f"HAVING COUNT(*) FILTER (WHERE {TRAFFIC_FILTER}) > 0"
    if project:
        having += " AND BOOL_OR(project = CAST(:project AS text))"
        params["project"] = project
    grouped = f"""
        SELECT visitor_id,
               MIN(created_at) AS first_seen,
               MAX(created_at) AS last_seen,
               ARRAY_AGG(DISTINCT project) AS projects,
               COUNT(*) FILTER (WHERE {TRAFFIC_FILTER}) AS pageviews,
               COUNT(*) FILTER (WHERE event_type IN
                   ('job_created', 'download_requested', 'qr_downloaded', 'qr_copied')) AS operations,
               MAX(actor_email) AS email,
               (ARRAY_AGG(user_agent ORDER BY created_at DESC) FILTER (WHERE user_agent IS NOT NULL))[1] AS user_agent
        FROM platform_events
        WHERE visitor_id IS NOT NULL AND created_at >= :since
        GROUP BY visitor_id {having}
    """
    total = (await rows(db, f"SELECT COUNT(*) AS n FROM ({grouped}) v", **params))[0]["n"]
    items = await rows(
        db,
        f"{grouped} ORDER BY last_seen DESC LIMIT :limit OFFSET :offset",
        **params,
        limit=page_size,
        offset=(page - 1) * page_size,
    )
    return {
        "items": [
            {
                "visitor_id": v["visitor_id"],
                "email": v["email"],
                "projects": v["projects"],
                "pageviews": v["pageviews"],
                "operations": v["operations"],
                "device": device_from_user_agent(v["user_agent"]),
                "browser": browser_from_user_agent(v["user_agent"]),
                "first_seen": v["first_seen"].isoformat(),
                "last_seen": v["last_seen"].isoformat(),
            }
            for v in items
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, -(-total // page_size)),
    }


@router.delete("/media/{user_id}")
async def delete_media_user(user_id: str, admin_user: User = Depends(require_admin)):
    """Delete a Media Downloader account."""
    await media_admin.act("DELETE", "/users", user_id)
    await record_event(
        project="media", event_type="admin_user_deleted", status="success",
        actor_email=admin_user.email, metadata={"target_id": user_id},
    )
    return {"user_id": user_id}


@router.patch("/{user_id}/role")
async def update_user_role(
    user_id: uuid.UUID,
    payload: RoleUpdateRequest,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Change a user's role to admin or user."""
    if payload.role not in ("admin", "user"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role must be either 'admin' or 'user'",
        )

    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    # Protect the primary admin
    if _is_primary_admin(user) and payload.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot demote the primary platform administrator",
        )

    previous_role = user.role
    user.role = payload.role
    await db.commit()
    await db.refresh(user)
    await record_event(
        project="docs", event_type="admin_role_changed", status="success",
        actor_email=admin_user.email,
        metadata={"target_email": user.email, "from": previous_role, "to": user.role},
    )

    return {
        "message": f"User role updated to {payload.role}",
        "user_id": str(user.id),
        "role": user.role,
    }


@router.patch("/{user_id}/status")
async def update_user_status(
    user_id: uuid.UUID,
    payload: StatusUpdateRequest,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Toggle a user's active/deactivated status."""
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot deactivate your own administrator account",
        )

    user.is_active = payload.is_active
    await db.commit()
    await db.refresh(user)
    await record_event(
        project="docs",
        event_type="admin_user_activated" if user.is_active else "admin_user_deactivated",
        status="success",
        actor_email=admin_user.email,
        metadata={"target_email": user.email},
    )

    return {
        "message": f"User status updated to {'active' if user.is_active else 'deactivated'}",
        "user_id": str(user.id),
        "is_active": user.is_active,
    }


@router.delete("/{user_id}")
async def delete_user(
    user_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Delete a user account."""
    user = await db.get(User, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )

    if user.id == admin_user.id or _is_primary_admin(user):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete the primary administrator account",
        )

    deleted_email = user.email
    await db.delete(user)
    await db.commit()
    await record_event(
        project="docs", event_type="admin_user_deleted", status="success",
        actor_email=admin_user.email, metadata={"target_email": deleted_email},
    )

    return {"message": "User deleted successfully", "user_id": str(user_id)}
