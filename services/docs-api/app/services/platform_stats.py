"""Cross-project numbers for the admin portal (Docs & PDF, Media Downloader, QR Forge).

Every app keeps its work somewhere else:

* docs  - the ``jobs`` table in this database
* media - ``download_*`` events. The media API deletes its own job rows after
  24 hours, so the events are the only lasting record of a download.
* qr    - ``qr_downloaded`` / ``qr_copied`` events (codes are made in the browser)

``OPERATIONS_SQL`` puts all three into one shape so they can be filtered,
counted and paged together.
"""

from __future__ import annotations

from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

TOOL_PROJECTS = ("docs", "media", "qr")

# Visits to the admin portal itself are not site traffic
TRAFFIC_FILTER = "event_type = 'page_view' AND COALESCE(path, '') NOT LIKE '/docs/admin%'"

OPERATIONS_SQL = """
WITH media_jobs AS (
    SELECT
        metadata->>'job_id' AS job_id,
        MIN(created_at) AS created_at,
        MAX(created_at) FILTER (WHERE event_type IN ('download_requested', 'download_retried')) AS requested_at,
        MAX(created_at) FILTER (WHERE event_type = 'download_completed') AS completed_at,
        MAX(created_at) FILTER (WHERE event_type = 'download_failed') AS failed_at,
        MAX(metadata->>'kind') AS kind,
        BOOL_OR(COALESCE(metadata->>'audio_only', 'false') = 'true') AS audio_only,
        MAX(metadata->>'site') AS site,
        MAX(metadata->>'file_name') AS file_name,
        MAX((metadata->>'size_bytes')::numeric)::bigint AS size_bytes,
        MAX((metadata->>'duration_seconds')::numeric)::float AS duration_seconds,
        MAX(metadata->>'error') FILTER (WHERE event_type = 'download_failed') AS error,
        MAX(actor_email) AS actor_email,
        MAX(user_ref) AS user_ref,
        -- The request event carries the browser's visitor id; worker events do not
        COALESCE(
            MAX(visitor_id) FILTER (WHERE event_type = 'download_requested'),
            MAX(visitor_id)
        ) AS visitor_id
    FROM platform_events
    WHERE project = 'media'
      AND event_type IN ('download_requested', 'download_retried', 'download_completed', 'download_failed')
      AND metadata->>'job_id' IS NOT NULL
    GROUP BY metadata->>'job_id'
),
operations AS (
    SELECT
        'docs' AS project,
        j.id::text AS id,
        REPLACE(j.tool, '-', '_') AS tool,
        j.status::text AS status,
        j.progress AS progress,
        COALESCE(j.output_filename, f.original_filename) AS name,
        j.output_size_bytes AS size_bytes,
        j.error_message AS error,
        u.email AS actor_email,
        j.owner_id::text AS user_ref,
        c.visitor_id AS visitor_id,
        CASE WHEN j.status = 'completed'
             THEN EXTRACT(EPOCH FROM j.updated_at - j.created_at)::float END AS duration_seconds,
        j.created_at AS created_at
    FROM jobs j
    LEFT JOIN users u ON u.id = j.owner_id
    LEFT JOIN files f ON f.id = j.input_file_id
    LEFT JOIN (
        SELECT metadata->>'job_id' AS job_id, MAX(visitor_id) AS visitor_id
        FROM platform_events
        WHERE project = 'docs' AND event_type = 'job_created'
        GROUP BY metadata->>'job_id'
    ) c ON c.job_id = j.id::text

    UNION ALL

    SELECT
        'media', m.job_id,
        CASE WHEN m.kind = 'playlist' THEN 'media_playlist'
             WHEN m.kind = 'audio' OR m.audio_only THEN 'media_audio'
             ELSE 'media_video' END,
        CASE
            WHEN m.completed_at IS NOT NULL
                 AND m.completed_at >= COALESCE(m.failed_at, m.completed_at)
                 AND m.completed_at >= COALESCE(m.requested_at, m.completed_at) THEN 'completed'
            WHEN m.failed_at IS NOT NULL
                 AND m.failed_at >= COALESCE(m.requested_at, m.failed_at) THEN 'failed'
            -- The media API drops jobs after 24 hours, so this one never finished
            WHEN m.requested_at < NOW() - INTERVAL '24 hours' THEN 'cancelled'
            ELSE 'processing'
        END,
        NULL::int,
        COALESCE(m.file_name, m.site),
        m.size_bytes, m.error, m.actor_email, m.user_ref, m.visitor_id,
        m.duration_seconds, m.created_at
    FROM media_jobs m

    UNION ALL

    SELECT
        'qr', e.id::text,
        'qr_' || COALESCE(NULLIF(e.metadata->>'qr_type', ''), 'url'),
        'completed', 100,
        CASE WHEN e.event_type = 'qr_copied' THEN 'Copied to clipboard'
             ELSE UPPER(COALESCE(e.metadata->>'format', 'file'))
                  || COALESCE(' · ' || (e.metadata->>'size_px') || ' px', '') END,
        NULL::bigint, NULL, e.actor_email, e.user_ref, e.visitor_id, NULL::float, e.created_at
    FROM platform_events e
    WHERE e.project = 'qr' AND e.event_type IN ('qr_downloaded', 'qr_copied')
)
"""


async def rows(db: AsyncSession, sql: str, **params: Any) -> list[dict[str, Any]]:
    """Run a read-only query and return plain dicts."""
    return [dict(r) for r in (await db.execute(text(sql), params)).mappings().all()]


def success_rate(completed: int, failed: int) -> float | None:
    """Share of finished work that succeeded; None until something has finished."""
    finished = completed + failed
    return round(completed / finished * 100, 1) if finished else None


def device_from_user_agent(ua: str | None) -> str:
    value = (ua or "").lower()
    if not value:
        return "Unknown"
    if "ipad" in value or "tablet" in value or ("android" in value and "mobile" not in value):
        return "Tablet"
    if "mobi" in value or "iphone" in value or "android" in value:
        return "Mobile"
    return "Desktop"


def browser_from_user_agent(ua: str | None) -> str:
    value = (ua or "").lower()
    for needle, label in (
        ("edg", "Microsoft Edge"),
        ("opr/", "Opera"),
        ("samsungbrowser", "Samsung Internet"),
        ("firefox", "Firefox"),
        ("fxios", "Firefox"),
        ("chrome", "Google Chrome"),
        ("crios", "Google Chrome"),
        ("safari", "Safari"),
    ):
        if needle in value:
            return label
    return "Other"
