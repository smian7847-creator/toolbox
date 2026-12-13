"""Everything people have processed: PDF jobs, media downloads and QR codes."""

from __future__ import annotations

import uuid
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db, require_admin
from app.api.v1.endpoints.admin.tools import tool_name
from app.models.job import Job
from app.models.user import User
from app.services import media_admin
from app.services.platform_events import record_event
from app.services.platform_stats import OPERATIONS_SQL, TOOL_PROJECTS, rows, success_rate

router = APIRouter()

# What the media API calls each state -> what the portal shows
MEDIA_STATUS = {
    "queued": "pending",
    "downloading": "processing",
    "processing": "processing",
    "completed": "completed",
    "failed": "failed",
}


@router.get("")
async def list_admin_operations(
    project: Literal["docs", "media", "qr"] | None = Query(default=None),
    status: Literal["active", "completed", "failed", "cancelled"] | None = Query(default=None),
    tool: str | None = Query(default=None, max_length=64),
    q: str | None = Query(default=None, max_length=200, description="File, site, tool or email"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    totals = {
        r["project"]: r
        for r in await rows(
            db,
            OPERATIONS_SQL
            + """
            SELECT COALESCE(project, 'all') AS project,
                   COUNT(*) AS total,
                   COUNT(*) FILTER (WHERE status = 'completed') AS completed,
                   COUNT(*) FILTER (WHERE status = 'failed') AS failed,
                   COUNT(*) FILTER (WHERE status IN ('pending', 'processing')) AS active,
                   COALESCE(SUM(size_bytes), 0)::bigint AS output_bytes
            FROM operations GROUP BY GROUPING SETS ((project), ())
            """,
        )
    }

    def stats(name: str) -> dict:
        r = totals.get(name) or {"total": 0, "completed": 0, "failed": 0, "active": 0, "output_bytes": 0}
        return {**r, "project": name, "success_rate": success_rate(r["completed"], r["failed"])}

    where, params = ["TRUE"], {}
    if project:
        where.append("project = CAST(:project AS text)")
        params["project"] = project
    if status == "active":
        where.append("status IN ('pending', 'processing')")
    elif status:
        where.append("status = CAST(:status AS text)")
        params["status"] = status
    if tool:
        where.append("tool = CAST(:tool AS text)")
        params["tool"] = tool.replace("-", "_")
    if q and q.strip():
        where.append("(name ILIKE :q OR actor_email ILIKE :q OR tool ILIKE :q OR visitor_id ILIKE :q)")
        params["q"] = f"%{q.strip()}%"
    condition = " AND ".join(where)

    total = (await rows(db, f"{OPERATIONS_SQL} SELECT COUNT(*) AS n FROM operations WHERE {condition}", **params))[0]["n"]
    items = await rows(
        db,
        f"""{OPERATIONS_SQL}
        SELECT * FROM operations WHERE {condition}
        ORDER BY created_at DESC, id LIMIT :limit OFFSET :offset""",
        **params,
        limit=page_size,
        offset=(page - 1) * page_size,
    )

    # The media API knows the live progress of recent downloads
    live = await media_admin.job_details([i["id"] for i in items if i["project"] == "media"])

    result = []
    for item in items:
        can_retry = can_delete = False
        if item["project"] == "docs":
            can_retry, can_delete = item["status"] in ("failed", "pending"), True
        elif item["project"] == "media":
            job = (live or {}).get(item["id"])
            if job:
                item["status"] = MEDIA_STATUS.get(job["status"], item["status"])
                item["progress"] = job["progress"]
                can_retry = job["canRetry"]
            can_delete = live is not None
        result.append(
            {
                **item,
                # A download that worked on a later try keeps its old error text
                "error": item["error"] if item["status"] == "failed" else None,
                "created_at": item["created_at"].isoformat(),
                "tool_name": tool_name(item["tool"]),
                "can_retry": can_retry,
                "can_delete": can_delete,
            }
        )

    return {
        "total_stats": stats("all"),
        "projects": [stats(name) for name in TOOL_PROJECTS],
        "media_available": live is not None,
        "items": result,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, -(-total // page_size)),
    }


async def _docs_job(db: AsyncSession, job_id: str) -> Job:
    try:
        job = await db.get(Job, uuid.UUID(job_id))
    except ValueError:
        job = None
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.delete("/{project}/{job_id}")
async def delete_operation(
    project: Literal["docs", "media"],
    job_id: str,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Remove one operation from the list (and, for media, its downloaded file)."""
    if project == "docs":
        await db.delete(await _docs_job(db, job_id))
    else:
        try:
            await media_admin.act("DELETE", "/jobs", job_id)
        except HTTPException as exc:
            # Already cleaned up over there: still drop it from this list
            if exc.status_code != 404:
                raise
        await db.execute(
            text(
                "DELETE FROM platform_events WHERE project = 'media' "
                "AND event_type LIKE 'download\\_%' AND metadata->>'job_id' = :job_id"
            ),
            {"job_id": job_id},
        )
    await db.commit()
    await record_event(
        project=project, event_type="admin_operation_deleted", status="success",
        actor_email=admin_user.email, metadata={"target_id": job_id},
    )
    return {"id": job_id}


@router.post("/{project}/{job_id}/retry")
async def retry_operation(
    project: Literal["docs", "media"],
    job_id: str,
    db: AsyncSession = Depends(get_db),
    admin_user: User = Depends(require_admin),
):
    """Run a failed or stuck operation again."""
    if project == "docs":
        job = await _docs_job(db, job_id)
        if job.status not in ("failed", "pending"):
            raise HTTPException(status_code=409, detail="Only failed or waiting jobs can be run again.")
        job.status = "pending"
        job.progress = 0
        job.retry_count += 1
        job.error_message = None
        # Commit first: the worker reads the job from its own connection
        await db.commit()

        from app.workers.tasks import dispatch_job

        dispatch_job.delay(str(job.id))
        await record_event(
            project="docs", event_type="job_retried", actor_email=admin_user.email,
            metadata={"target_id": job_id, "tool": job.tool},
        )
    else:
        await media_admin.act("POST", "/jobs", job_id, "/retry")
        # job_id ties this to the download, so it shows as running again
        await record_event(
            project="media", event_type="download_retried", metadata={"job_id": job_id, "by": admin_user.email},
        )
    return {"id": job_id, "status": "pending"}
