"use client";

/**
 * Browser-side activity tracking for the ToolBox platform admin.
 * Events go to the docs API (/api/v1/events/track), which only accepts a
 * small allow-list of event types. Tracking never throws.
 *
 * The same file is copied into each app (hub, docs, media, qr) because the
 * apps do not share a package.
 */
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export type PlatformProject = "hub" | "docs" | "media" | "qr";

const VISITOR_KEY = "tb_vid";
const TRACK_URL = "/api/v1/events/track";
const PRESENCE_URL = "/api/v1/health/ping";
const PRESENCE_INTERVAL_MS = 20_000;

/** Anonymous id of this browser, shared by every ToolBox app. */
export function visitorId(): string | null {
  try {
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

function referrerPath(): string | null {
  try {
    if (!document.referrer) return null;
    const ref = new URL(document.referrer);
    return ref.origin === window.location.origin ? ref.pathname : ref.hostname;
  } catch {
    return null;
  }
}

export function trackPlatformEvent(
  project: PlatformProject,
  eventType: string,
  metadata?: Record<string, string | number | boolean | null>
): void {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({
      project,
      event_type: eventType,
      visitor_id: visitorId(),
      path: window.location.pathname,
      metadata: { ...metadata, referrer: referrerPath() },
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(TRACK_URL, new Blob([body], { type: "application/json" }));
    } else {
      void fetch(TRACK_URL, {
        method: "POST",
        body,
        keepalive: true,
        headers: { "Content-Type": "application/json" },
      }).catch(() => undefined);
    }
  } catch {
    /* tracking is best effort */
  }
}

function sendPresence(project: PlatformProject): void {
  if (document.visibilityState === "hidden") return;
  void fetch(PRESENCE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: visitorId(), project }),
  }).catch(() => undefined);
}

/**
 * Records a page_view on first load and on every client-side navigation, and
 * keeps the visitor counted as "active now" while the page is open. The admin
 * portal itself is not counted as site traffic.
 */
export function PageViewTracker({ project }: { project: PlatformProject }) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    if (!isAdmin) trackPlatformEvent(project, "page_view");
  }, [project, pathname, isAdmin]);

  useEffect(() => {
    if (isAdmin) return;
    sendPresence(project);
    const timer = setInterval(() => sendPresence(project), PRESENCE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [project, isAdmin]);

  return null;
}
