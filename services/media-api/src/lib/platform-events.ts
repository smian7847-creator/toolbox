/**
 * Sends activity events to the platform admin (docs-api /api/v1/events/ingest).
 *
 * Fire-and-forget: tracking must never slow down or break a request, so every
 * error is swallowed. Disabled unless PLATFORM_EVENTS_URL and
 * PLATFORM_EVENTS_TOKEN are both set.
 */
import type { FastifyRequest } from 'fastify';

export interface PlatformEvent {
  eventType: string;
  status?: 'success' | 'failed';
  actorEmail?: string | null;
  userRef?: string | null;
  visitorId?: string | null;
  path?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, string | number | boolean | null | undefined>;
}

const TIMEOUT_MS = 2000;

/** The id the page-view tracker uses, so one person is one visitor in the admin. */
function browserVisitorId(request: FastifyRequest): string | null {
  const id = request.headers['x-visitor-id'];
  return typeof id === 'string' && /^[\w-]{8,64}$/.test(id) ? id : null;
}

/** IP, user agent, path and visitor/user ids taken from a Fastify request. */
export function requestContext(request: FastifyRequest): Partial<PlatformEvent> {
  const user = request.user as { id?: string; email?: string } | undefined;
  return {
    ipAddress: request.ip ?? null,
    userAgent: (request.headers['user-agent'] as string | undefined) ?? null,
    path: request.url.split('?')[0],
    visitorId: browserVisitorId(request) ?? ((request as unknown as Record<string, unknown>).visitorId as string | undefined) ?? null,
    userRef: user?.id ?? null,
    actorEmail: user?.email ?? null,
  };
}

/** Host name only, so the admin log shows the site without storing full URLs. */
export function sourceHost(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function trackEvent(event: PlatformEvent): void {
  const url = process.env.PLATFORM_EVENTS_URL;
  const token = process.env.PLATFORM_EVENTS_TOKEN;
  if (!url || !token || process.env.NODE_ENV === 'test') return;

  const metadata = event.metadata
    ? Object.fromEntries(Object.entries(event.metadata).filter(([, v]) => v !== undefined))
    : undefined;

  const body = JSON.stringify({
    events: [
      {
        project: 'media',
        event_type: event.eventType,
        status: event.status ?? null,
        actor_email: event.actorEmail ?? null,
        user_ref: event.userRef ?? null,
        visitor_id: event.visitorId ?? null,
        path: event.path ?? null,
        ip_address: event.ipAddress ?? null,
        user_agent: event.userAgent?.slice(0, 512) ?? null,
        metadata,
        occurred_at: new Date().toISOString(),
      },
    ],
  });

  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Internal-Token': token },
    body,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch(() => {
    /* tracking is best effort */
  });
}
