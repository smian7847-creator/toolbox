"""Traffic and usage numbers for every project, read from recorded events.

Visitors and page views come from ``page_view`` events, work done comes from
the shared operations query. Nothing here is estimated.
"""

from __future__ import annotations

from collections import Counter
from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.api.v1.endpoints.admin.tools import tool_name
from app.api.v1.endpoints.health import active_visitors_by_project
from app.models.ad_banner import AdBanner
from app.models.platform_event import PROJECTS
from app.models.user import User
from app.services.platform_stats import (
    OPERATIONS_SQL,
    TRAFFIC_FILTER,
    browser_from_user_agent,
    device_from_user_agent,
    rows,
    success_rate,
)

router = APIRouter()


async def _timezone(db: AsyncSession, name: str) -> str:
    """Only accept names Postgres knows, so a bad value cannot break the query."""
    found = await db.scalar(text("SELECT name FROM pg_timezone_names WHERE name = :name"), {"name": name})
    return found or "UTC"


def _shares(counter: Counter[str], limit: int) -> list[dict]:
    total = sum(counter.values()) or 1
    return [
        {"label": label, "visitors": count, "percentage": round(count / total * 100)}
        for label, count in counter.most_common(limit)
    ]


@router.get("/overview")
async def get_admin_analytics_overview(
    days: int = Query(default=7, ge=1, le=90),
    project: Literal["docs", "media", "qr", "hub"] | None = Query(default=None),
    tz: str = Query(default="UTC", max_length=64, description="IANA time zone for the day buckets"),
    db: AsyncSession = Depends(get_db),
):
    zone = await _timezone(db, tz)
    # One day is shown hour by hour; anything longer day by day
    unit, count = ("hour", 24) if days == 1 else ("day", days)
    buckets = [
        r["bucket"]
        for r in await rows(
            db,
            f"""
            SELECT generate_series(
                date_trunc('{unit}', NOW() AT TIME ZONE CAST(:tz AS text)) - INTERVAL '{count - 1} {unit}',
                date_trunc('{unit}', NOW() AT TIME ZONE CAST(:tz AS text)),
                INTERVAL '1 {unit}'
            ) AS bucket
            """,
            tz=zone,
        )
    ]
    # Bucket edges are local wall-clock times, so compare in local time as well
    scope = {"tz": zone, "start": buckets[0]}
    in_range = "(created_at AT TIME ZONE CAST(:tz AS text)) >= :start"
    bucket = f"date_trunc('{unit}', created_at AT TIME ZONE CAST(:tz AS text))"

    # ── Traffic: per project and for all projects together ───────────────
    traffic_sql = """
        SELECT {cols} COALESCE(project, 'all') AS project,
               COUNT(*) AS pageviews,
               COUNT(DISTINCT COALESCE(visitor_id, ip_address)) AS visitors
        FROM platform_events
        WHERE {traffic} AND {in_range}
        GROUP BY {group}
    """
    traffic = {
        r["project"]: r
        for r in await rows(
            db,
            traffic_sql.format(
                cols="", traffic=TRAFFIC_FILTER, in_range=in_range, group="GROUPING SETS ((project), ())"
            ),
            **scope,
        )
    }
    traffic_trend = {
        (r["bucket"], r["project"]): r
        for r in await rows(
            db,
            traffic_sql.format(
                cols=f"{bucket} AS bucket,",
                traffic=TRAFFIC_FILTER,
                in_range=in_range,
                group="GROUPING SETS ((1, project), (1))",
            ),
            **scope,
        )
    }

    # ── Work done ────────────────────────────────────────────────────────
    operations = {
        r["project"]: r
        for r in await rows(
            db,
            OPERATIONS_SQL
            + f"""
            SELECT COALESCE(project, 'all') AS project,
                   COUNT(*) AS total,
                   COUNT(*) FILTER (WHERE status = 'completed') AS completed,
                   COUNT(*) FILTER (WHERE status = 'failed') AS failed,
                   AVG(duration_seconds) FILTER (WHERE status = 'completed') AS avg_seconds
            FROM operations WHERE {in_range}
            GROUP BY GROUPING SETS ((project), ())
            """,
            **scope,
        )
    }
    operations_trend = {
        (r["bucket"], r["project"]): r["total"]
        for r in await rows(
            db,
            OPERATIONS_SQL
            + f"""
            SELECT {bucket} AS bucket, COALESCE(project, 'all') AS project, COUNT(*) AS total
            FROM operations WHERE {in_range}
            GROUP BY GROUPING SETS ((1, project), (1))
            """,
            **scope,
        )
    }

    active = active_visitors_by_project()

    def summary(name: str) -> dict:
        seen, done = traffic.get(name), operations.get(name)
        average = done["avg_seconds"] if done else None
        return {
            "project": name,
            "active_now": active.get(name, 0),
            "visitors": seen["visitors"] if seen else 0,
            "pageviews": seen["pageviews"] if seen else 0,
            "operations": done["total"] if done else 0,
            "failed": done["failed"] if done else 0,
            "success_rate": success_rate(done["completed"], done["failed"]) if done else None,
            "avg_seconds": round(float(average), 1) if average is not None else None,
        }

    def point(at, name: str) -> dict:
        seen = traffic_trend.get((at, name))
        return {
            "visitors": seen["visitors"] if seen else 0,
            "pageviews": seen["pageviews"] if seen else 0,
            "operations": operations_trend.get((at, name), 0),
        }

    # ── Details for the chosen project (or all of them) ──────────────────
    only = "AND project = CAST(:project AS text)" if project else ""
    chosen = {**scope, **({"project": project} if project else {})}

    top_tools = await rows(
        db,
        OPERATIONS_SQL
        + f"""
        SELECT project, tool, COUNT(*) AS count,
               COUNT(*) FILTER (WHERE status = 'failed') AS failed
        FROM operations WHERE {in_range} {only}
        GROUP BY project, tool ORDER BY count DESC, tool LIMIT 8
        """,
        **chosen,
    )
    top_pages = await rows(
        db,
        f"""
        SELECT project, COALESCE(path, '/') AS path, COUNT(*) AS pageviews,
               COUNT(DISTINCT COALESCE(visitor_id, ip_address)) AS visitors
        FROM platform_events WHERE {TRAFFIC_FILTER} AND {in_range} {only}
        GROUP BY project, COALESCE(path, '/') ORDER BY pageviews DESC, path LIMIT 8
        """,
        **chosen,
    )
    agents = await rows(
        db,
        f"""
        SELECT DISTINCT ON (COALESCE(visitor_id, ip_address)) user_agent
        FROM platform_events WHERE {TRAFFIC_FILTER} AND {in_range} {only}
        ORDER BY COALESCE(visitor_id, ip_address), created_at DESC
        """,
        **chosen,
    )

    impressions, clicks = (
        await db.execute(
            select(
                func.coalesce(func.sum(AdBanner.impression_count), 0),
                func.coalesce(func.sum(AdBanner.click_count), 0),
            )
        )
    ).one()

    return {
        "days": days,
        "bucket": unit,
        "total": summary("all"),
        "projects": [summary(name) for name in PROJECTS],
        "trend": [
            {"at": at.isoformat(), "all": point(at, "all"), **{name: point(at, name) for name in PROJECTS}}
            for at in buckets
        ],
        "top_tools": [{**t, "name": tool_name(t["tool"])} for t in top_tools],
        "top_pages": top_pages,
        "devices": _shares(Counter(device_from_user_agent(a["user_agent"]) for a in agents), 4),
        "browsers": _shares(Counter(browser_from_user_agent(a["user_agent"]) for a in agents), 5),
        "registered_users": await db.scalar(select(func.count(User.id))) or 0,
        "ads": {"impressions": int(impressions), "clicks": int(clicks)},
    }
