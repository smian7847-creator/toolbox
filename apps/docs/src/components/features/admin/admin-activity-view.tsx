"use client";

import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  adminActivityApi,
  type ActivityItem,
  type ActivityRange,
  type ActivityResponse,
  type PlatformProject,
} from "@/lib/api/admin-activity";
import { cn } from "@/lib/utils/cn";
import { formatNumber, ProjectTag, PROJECT_LABEL, timeAgo } from "./platform-ui";

const EVENT_LABEL: Record<string, string> = {
  page_view: "Page view",
  tool_opened: "Opened tool",
  login: "Signed in",
  login_failed: "Sign-in failed",
  user_registered: "Account created",
  file_uploaded: "File uploaded",
  job_created: "Job started",
  job_completed: "Job completed",
  job_failed: "Job failed",
  media_lookup: "Link looked up",
  download_requested: "Download requested",
  download_completed: "Download finished",
  download_failed: "Download failed",
  file_downloaded: "File saved by user",
  qr_downloaded: "QR code downloaded",
  qr_copied: "QR code copied",
  admin_role_changed: "Admin: role changed",
  admin_user_activated: "Admin: user activated",
  admin_user_deactivated: "Admin: user deactivated",
  admin_user_deleted: "Admin: user deleted",
  admin_operation_deleted: "Admin: operation deleted",
  job_retried: "Admin: job run again",
  download_retried: "Admin: download run again",
};

const RANGES: { value: ActivityRange; label: string }[] = [
  { value: "24h", label: "24 hours" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
];

// Metadata keys shown inline in the log, in this order
const DETAIL_KEYS = [
  "tool",
  "site",
  "title",
  "quality",
  "qr_type",
  "format",
  "filename",
  "file_name",
  "target_email",
  "duration_seconds",
  "error",
];

function eventLabel(type: string) {
  return EVENT_LABEL[type] ?? type.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

function formatTime(iso: string | null) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function details(item: ActivityItem) {
  const parts: string[] = [];
  for (const key of DETAIL_KEYS) {
    const value = item.metadata?.[key];
    if (value === null || value === undefined || value === "") continue;
    if (key === "duration_seconds") parts.push(`${value}s`);
    else if (key === "error") parts.push(`Error: ${value}`);
    else parts.push(String(value));
  }
  if (parts.length === 0 && item.event_type === "page_view" && item.path) parts.push(item.path);
  return parts.join(" · ");
}

export function AdminActivityView() {
  const [range, setRange] = useState<ActivityRange>("7d");
  const [project, setProject] = useState<PlatformProject | null>(null);
  const [eventType, setEventType] = useState<string | null>(null);
  const [status, setStatus] = useState<"success" | "failed" | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data, isLoading, isFetching, refetch, isError } = useQuery<ActivityResponse>({
    queryKey: ["admin-activity", range, project, eventType, status, query, page],
    queryFn: () =>
      adminActivityApi.list({
        range,
        project: project ?? undefined,
        event_type: eventType ?? undefined,
        status: status ?? undefined,
        q: query || undefined,
        page,
        page_size: 25,
      }),
    refetchInterval: 15000,
    placeholderData: (prev) => prev,
  });

  const totals = useMemo(() => {
    const rows = data?.projects ?? [];
    return {
      events: rows.reduce((s, p) => s + p.events, 0),
      failures: rows.reduce((s, p) => s + p.failures, 0),
    };
  }, [data]);

  function resetPage<T>(setter: (v: T) => void) {
    return (v: T) => {
      setter(v);
      setPage(1);
    };
  }
  const chooseProject = resetPage(setProject);
  const chooseEventType = resetPage(setEventType);
  const chooseStatus = resetPage(setStatus);

  const hasFilters = Boolean(project || eventType || status || query);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Platform activity</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything people do across Docs &amp; PDF, Media Downloader, QR Forge and the home page.
            Refreshes every 15 seconds.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex overflow-hidden rounded-md border border-border" role="group" aria-label="Time range">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => {
                  setRange(r.value);
                  setPage(1);
                }}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium transition-colors",
                  range === r.value
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", isFetching && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {isError && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          Could not load activity. Check that the docs API is running and you are signed in as an admin.
        </div>
      )}

      {/* Per-project summary */}
      <section aria-label="Projects" className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => chooseProject(null)}
          className={cn(
            "bg-card p-4 text-left transition-colors hover:bg-muted/50",
            project === null && "bg-muted/60"
          )}
        >
          <div className="text-xs font-medium text-muted-foreground">All projects</div>
          <div className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
            {isLoading ? "—" : formatNumber(totals.events)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            events · {isLoading ? "—" : formatNumber(totals.failures)} failed
          </div>
        </button>
        {(data?.projects ?? (["docs", "media", "qr", "hub"] as PlatformProject[]).map((p) => ({
          project: p,
          events: 0,
          visitors: 0,
          failures: 0,
          last_event_at: null,
        }))).map((p) => (
          <button
            key={p.project}
            type="button"
            onClick={() => chooseProject(project === p.project ? null : p.project)}
            className={cn(
              "bg-card p-4 text-left transition-colors hover:bg-muted/50",
              project === p.project && "bg-muted/60"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{PROJECT_LABEL[p.project]}</span>
              <ProjectTag project={p.project} />
            </div>
            <div className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
              {isLoading ? "—" : formatNumber(p.events)}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {formatNumber(p.visitors)} visitors ·{" "}
              <span className={cn(p.failures > 0 && "font-medium text-destructive")}>
                {formatNumber(p.failures)} failed
              </span>
            </div>
            <div className="mt-1 text-[11px] text-muted-foreground/80">Last: {timeAgo(p.last_event_at, "No events")}</div>
          </button>
        ))}
      </section>

      {/* Event type breakdown */}
      <section aria-label="Event types" className="rounded-md border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
          <h2 className="text-sm font-semibold text-foreground">
            Event types{project ? ` · ${PROJECT_LABEL[project]}` : ""}
          </h2>
          <span className="text-xs text-muted-foreground">Select a row to filter the log</span>
        </div>
        {data && data.event_types.length > 0 ? (
          <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {data.event_types.map((t) => {
              const active = eventType === t.event_type && project === t.project;
              return (
                <button
                  key={`${t.project}-${t.event_type}`}
                  type="button"
                  onClick={() => {
                    if (active) {
                      chooseEventType(null);
                    } else {
                      setProject(t.project);
                      chooseEventType(t.event_type);
                    }
                  }}
                  className={cn(
                    "flex items-center justify-between gap-3 border-border px-4 py-2 text-left text-sm transition-colors hover:bg-muted/50 sm:border-b",
                    active && "bg-muted/60"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ProjectTag project={t.project} />
                    <span className="truncate text-foreground">{eventLabel(t.event_type)}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {formatNumber(t.count)}
                    {t.failures > 0 && <span className="ml-1.5 text-destructive">({t.failures} failed)</span>}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="px-4 py-6 text-sm text-muted-foreground">
            {isLoading ? "Loading…" : "No events in this period."}
          </p>
        )}
      </section>

      {/* Event log */}
      <section aria-label="Event log" className="rounded-md border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
          <h2 className="mr-auto text-sm font-semibold text-foreground">
            Event log{" "}
            <span className="font-normal text-muted-foreground">
              ({data ? formatNumber(data.total) : "—"})
            </span>
          </h2>

          {project && (
            <FilterChip label={PROJECT_LABEL[project]} onClear={() => chooseProject(null)} />
          )}
          {eventType && <FilterChip label={eventLabel(eventType)} onClear={() => chooseEventType(null)} />}

          <select
            value={status ?? ""}
            onChange={(e) => chooseStatus((e.target.value || null) as "success" | "failed" | null)}
            className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
            aria-label="Outcome"
          >
            <option value="">Any outcome</option>
            <option value="success">Succeeded</option>
            <option value="failed">Failed</option>
          </select>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search.trim());
              setPage(1);
            }}
            className="relative"
          >
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Email, visitor ID or IP"
              className="h-8 w-56 pl-8 text-xs"
            />
          </form>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setProject(null);
                setEventType(null);
                setStatus(null);
                setSearch("");
                setQuery("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                <th className="px-4 py-2 font-medium">Time</th>
                <th className="px-4 py-2 font-medium">Project</th>
                <th className="px-4 py-2 font-medium">Event</th>
                <th className="px-4 py-2 font-medium">User</th>
                <th className="px-4 py-2 font-medium">Details</th>
                <th className="px-4 py-2 font-medium">IP</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && data?.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    No events match these filters.
                  </td>
                </tr>
              )}
              {data?.items.map((item) => {
                const open = expanded === item.id;
                return (
                  <Fragment key={item.id}>
                    <tr
                      onClick={() => setExpanded(open ? null : item.id)}
                      className={cn(
                        "cursor-pointer border-b border-border/60 align-top transition-colors hover:bg-muted/40",
                        open && "bg-muted/40"
                      )}
                    >
                      <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-muted-foreground">
                        {formatTime(item.created_at)}
                      </td>
                      <td className="px-4 py-2.5">
                        <ProjectTag project={item.project} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <span className="flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              item.status === "failed"
                                ? "bg-destructive"
                                : item.status === "success"
                                  ? "bg-emerald-500"
                                  : "bg-muted-foreground/40"
                            )}
                          />
                          <span className={cn("text-foreground", item.status === "failed" && "text-destructive")}>
                            {eventLabel(item.event_type)}
                          </span>
                        </span>
                      </td>
                      <td className="max-w-[14rem] truncate px-4 py-2.5 text-foreground">
                        {item.actor_email ?? (
                          <span className="text-muted-foreground">
                            {item.visitor_id ? `Visitor ${item.visitor_id.slice(0, 8)}` : "Anonymous"}
                          </span>
                        )}
                      </td>
                      <td className="max-w-[22rem] truncate px-4 py-2.5 text-muted-foreground">{details(item)}</td>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-muted-foreground">
                        {item.ip_address ?? "—"}
                      </td>
                    </tr>
                    {open && (
                      <tr className="border-b border-border/60 bg-muted/20">
                        <td colSpan={6} className="px-4 py-3">
                          <dl className="grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-[8rem_1fr]">
                            <dt className="text-muted-foreground">Path</dt>
                            <dd className="break-all font-mono text-foreground">{item.path ?? "—"}</dd>
                            <dt className="text-muted-foreground">Visitor ID</dt>
                            <dd className="break-all font-mono text-foreground">{item.visitor_id ?? "—"}</dd>
                            <dt className="text-muted-foreground">Browser</dt>
                            <dd className="break-all text-foreground">{item.user_agent ?? "—"}</dd>
                            {Object.entries(item.metadata ?? {}).map(([k, v]) => (
                              <Fragment key={k}>
                                <dt className="text-muted-foreground">{k.replace(/_/g, " ")}</dt>
                                <dd className="break-all text-foreground">{v === null ? "—" : String(v)}</dd>
                              </Fragment>
                            ))}
                          </dl>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {data && data.total_pages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
            <span>
              Page {data.page} of {data.total_pages}
            </span>
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/50 py-0.5 pl-2 pr-1 text-xs text-foreground">
      {label}
      <button
        type="button"
        onClick={onClear}
        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label={`Remove filter ${label}`}
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
