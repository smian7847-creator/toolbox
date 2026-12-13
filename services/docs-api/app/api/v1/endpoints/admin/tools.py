"""Every tool on the platform with how often it is used and how often it works."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_db
from app.services.platform_stats import OPERATIONS_SQL, TOOL_PROJECTS, rows, success_rate

router = APIRouter()

# (project, tool id as recorded with each run, name, category, public address)
TOOLS: list[tuple[str, str, str, str, str]] = [
    ("docs", "merge_pdf", "Merge PDF", "pdf", "/docs/tools/merge-pdf"),
    ("docs", "split_pdf", "Split PDF", "pdf", "/docs/tools/split-pdf"),
    ("docs", "compress_pdf", "Compress PDF", "pdf", "/docs/tools/compress-pdf"),
    ("docs", "pdf_to_word", "PDF to Word", "convert", "/docs/tools/pdf-to-word"),
    ("docs", "pdf_to_excel", "PDF to Excel", "convert", "/docs/tools/pdf-to-excel"),
    ("docs", "word_to_pdf", "Word to PDF", "convert", "/docs/tools/word-to-pdf"),
    ("docs", "powerpoint_to_pdf", "PowerPoint to PDF", "convert", "/docs/tools/powerpoint-to-pdf"),
    ("docs", "excel_to_pdf", "Excel to PDF", "convert", "/docs/tools/excel-to-pdf"),
    ("docs", "edit_pdf", "Edit PDF", "pdf", "/docs/tools/edit-pdf"),
    ("docs", "pdf_to_image", "PDF to JPG", "convert", "/docs/tools/pdf-to-image"),
    ("docs", "image_to_pdf", "JPG to PDF", "convert", "/docs/tools/image-to-pdf"),
    ("docs", "sign_pdf", "Sign PDF", "protect", "/docs/tools/sign-pdf"),
    ("docs", "watermark_pdf", "Watermark PDF", "protect", "/docs/tools/watermark-pdf"),
    ("docs", "rotate_pdf", "Rotate PDF", "organize", "/docs/tools/rotate-pdf"),
    ("docs", "delete_pages", "Delete Pages", "organize", "/docs/tools/delete-pages"),
    ("docs", "password_protect", "Protect PDF", "protect", "/docs/tools/protect-pdf"),
    ("docs", "ocr_extraction", "OCR Text", "convert", "/docs/tools/ocr"),
    ("docs", "organize_pdf", "Organize PDF", "organize", "/docs/tools/organize-pdf"),
    ("docs", "page_numbers", "Page Numbers", "pdf", "/docs/tools/page-numbers"),
    ("docs", "unlock_pdf", "Unlock PDF", "protect", "/docs/tools/unlock-pdf"),
    ("docs", "crop_pdf", "Crop PDF", "pdf", "/docs/tools/crop-pdf"),
    ("docs", "repair_pdf", "Repair PDF", "pdf", "/docs/tools/repair-pdf"),
    ("docs", "html_to_pdf", "HTML to PDF", "convert", "/docs/tools/html-to-pdf"),
    ("docs", "pdf_to_pdfa", "PDF to PDF/A", "convert", "/docs/tools/pdf-to-pdfa"),
    ("docs", "redact_pdf", "Redact PDF", "protect", "/docs/tools/redact-pdf"),
    ("docs", "pdf_forms", "PDF Forms", "pdf", "/docs/tools/pdf-forms"),
    ("docs", "ocr_pdf", "OCR PDF", "pdf", "/docs/tools/ocr-pdf"),
    ("docs", "compare_pdf", "Compare PDF", "pdf", "/docs/tools/compare-pdf"),
    ("media", "media_video", "Video downloader", "download", "/media"),
    ("media", "media_audio", "Music & audio", "download", "/media/audio"),
    ("media", "media_playlist", "Albums & playlists", "download", "/media/album"),
    ("qr", "qr_url", "Website URL QR", "generate", "/qr/create?type=url"),
    ("qr", "qr_text", "Plain text QR", "generate", "/qr/create?type=text"),
    ("qr", "qr_wifi", "Wi-Fi QR", "generate", "/qr/create?type=wifi"),
    ("qr", "qr_vcard", "Contact (vCard) QR", "generate", "/qr/create?type=vcard"),
    ("qr", "qr_email", "Email QR", "generate", "/qr/create?type=email"),
    ("qr", "qr_phone", "Phone QR", "generate", "/qr/create?type=phone"),
    ("qr", "qr_sms", "SMS QR", "generate", "/qr/create?type=sms"),
    ("qr", "qr_whatsapp", "WhatsApp QR", "generate", "/qr/create?type=whatsapp"),
    ("qr", "qr_location", "Location QR", "generate", "/qr/create?type=location"),
]
TOOL_NAMES = {tool_id: name for _, tool_id, name, _, _ in TOOLS}


def tool_name(tool_id: str) -> str:
    return TOOL_NAMES.get(tool_id) or tool_id.replace("_", " ").capitalize()


@router.get("")
async def list_admin_tools(
    days: int = Query(default=30, ge=1, le=90),
    db: AsyncSession = Depends(get_db),
):
    since = datetime.now(timezone.utc) - timedelta(days=days)
    usage = {
        (r["project"], r["tool"]): r
        for r in await rows(
            db,
            OPERATIONS_SQL
            + """
            SELECT project, tool,
                   COUNT(*) AS runs,
                   COUNT(*) FILTER (WHERE status = 'completed') AS completed,
                   COUNT(*) FILTER (WHERE status = 'failed') AS failed,
                   AVG(duration_seconds) FILTER (WHERE status = 'completed') AS avg_seconds,
                   MAX(created_at) AS last_used_at
            FROM operations WHERE created_at >= :since
            GROUP BY project, tool
            """,
            since=since,
        )
    }

    tools = []
    for project, tool_id, name, category, url in TOOLS:
        used = usage.get((project, tool_id))
        average = used["avg_seconds"] if used else None
        tools.append(
            {
                "id": tool_id,
                "project": project,
                "name": name,
                "category": category,
                "url": url,
                "runs": used["runs"] if used else 0,
                "completed": used["completed"] if used else 0,
                "failed": used["failed"] if used else 0,
                "success_rate": success_rate(used["completed"], used["failed"]) if used else None,
                "avg_seconds": round(float(average), 1) if average is not None else None,
                "last_used_at": used["last_used_at"].isoformat() if used else None,
            }
        )

    projects = []
    for project in TOOL_PROJECTS:
        own = [t for t in tools if t["project"] == project]
        used_rows = [r for (p, _), r in usage.items() if p == project]
        completed = sum(r["completed"] for r in used_rows)
        failed = sum(r["failed"] for r in used_rows)
        projects.append(
            {
                "project": project,
                "tools": len(own),
                "used": sum(1 for t in own if t["runs"]),
                "runs": sum(r["runs"] for r in used_rows),
                "failed": failed,
                "success_rate": success_rate(completed, failed),
            }
        )
    return {"days": days, "projects": projects, "tools": tools}
