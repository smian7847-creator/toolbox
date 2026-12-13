"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { analyticsApi, type AnalyticsOverview, type Share, type TrendPoint, type TrendValues } from "@/lib/api/analytics";
import type { PlatformProject } from "@/lib/api/admin-activity";
import { cn } from "@/lib/utils/cn";
import {
  formatDuration,
  formatNumber,
  formatRate,
  Notice,
  PageHeader,
  Panel,
  ProjectCards,
  ProjectTag,
  PROJECT_LABEL,
  RefreshButton,
  Segmented,
  TH,
} from "./platform-ui";

type Metric = keyof TrendValues;
type Scope = PlatformProject | "all";

const PROJECTS: PlatformProject[] = ["docs", "media", "qr", "hub"];
const RANGES = [
  { value: 1, label: "24 hours" },
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];
const METRICS: { value: Metric; label: string }[] = [
  { value: "visitors", label: "Visitors" },
  { value: "pageviews", label: "Page views" },
  { value: "operations", label: "Files & codes" },
];

// The server sends local wall-clock times without a zone, so format them as they are
function bucketLabel(at: string, bucket: "hour" | "day") {
  const date = new Date(at);
  return bucket === "hour"
    ? date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function AdminAnalyticsView() {
  const [days, setDays] = useState(7);
  const [project, setProject] = useState<PlatformProject | null>(null);
  const [metric, setMetric] = useState<Metric>("visitors");

  const { data, isLoading, isFetching, isError, refetch } = useQuery<AnalyticsOverview>({
    queryKey: ["admin-analytics", days, project],
    queryFn: () => analyticsApi.getOverview(days, project),
    refetchInterval: 15000,
    placeholderData: (previous) => previous,
  });

  const value = (n: number | undefined) => (n === undefined ? "—" : formatNumber(n));
  const scope: Scope = project ?? "all";
  const selected = project ? data?.projects.find((p) => p.project === project) : data?.total;
  const scopeName = project ? PROJECT_LABEL[project] : "all projects";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Traffic and analytics"
        description="Visitors, page views and work done on Docs & PDF, Media Downloader, QR Forge and the home page."
      >
        <Segmented label="Time range" options={RANGES} value={days} onChange={setDays} />
        <RefreshButton busy={isFetching} onClick={() => refetch()} />
      </PageHeader>

      {isError && <Notice tone="error">Could not load the numbers. Check that the docs API is running.</Notice>}

      <ProjectCards
        selected={project}
        onSelect={setProject}
        cards={[null, ...PROJECTS].map((name) => {
          const s = name ? data?.projects.find((p) => p.project === name) : data?.total;
          return {
            project: name,
            value: value(s?.visitors),
            lines: [
              `visitors · ${value(s?.pageviews)} page views`,
              <span key="now" className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn("h-1.5 w-1.5 rounded-full", s?.active_now ? "bg-emerald-500" : "bg-muted-foreground/40")}
                />
                {value(s?.active_now)} active now
              </span>,
            ],
          };
        })}
      />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border lg:grid-cols-5">
        {[
          { label: "Files & codes made", value: value(selected?.operations) },
          { label: "Failed", value: value(selected?.failed), bad: Boolean(selected?.failed) },
          { label: "Success rate", value: formatRate(selected?.success_rate ?? null) },
          { label: "Average time per file", value: formatDuration(selected?.avg_seconds ?? null) },
          {
            label: "Page views per visitor",
            value: selected?.visitors ? (selected.pageviews / selected.visitors).toFixed(1) : "—",
          },
        ].map((item) => (
          <div key={item.label} className="bg-card p-4 last:col-span-2 lg:last:col-span-1">
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className={cn("mt-1 text-lg font-semibold tabular-nums text-foreground", item.bad && "text-red-600 dark:text-red-400")}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <Panel
        title={`${METRICS.find((m) => m.value === metric)?.label}: ${scopeName}`}
        aside={<Segmented label="Measure" options={METRICS} value={metric} onChange={setMetric} />}
      >
        <div className="p-4">
          <TrendBars trend={data?.trend ?? []} bucket={data?.bucket ?? "day"} scope={scope} metric={metric} />
        </div>
        {!project && data && (
          <div className="grid gap-px border-t border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {PROJECTS.map((name) => (
              <div key={name} className="bg-card p-4">
                <div className="mb-3 text-xs font-medium text-foreground">{PROJECT_LABEL[name]}</div>
                <TrendBars trend={data.trend} bucket={data.bucket} scope={name} metric={metric} shared={PROJECTS} compact />
              </div>
            ))}
          </div>
        )}
        {data && <TrendTable data={data} metric={metric} />}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title={`Most used tools: ${scopeName}`}
          aside={
            <Link href="/admin/tools" className="text-xs font-medium text-muted-foreground hover:text-foreground hover:underline">
              All tools
            </Link>
          }
        >
          <RankedList
            loading={isLoading}
            empty="No tool was used in this period."
            rows={(data?.top_tools ?? []).map((t) => ({
              key: `${t.project}-${t.tool}`,
              project: t.project,
              label: t.name,
              count: t.count,
              note: t.failed > 0 ? `${formatNumber(t.failed)} failed` : undefined,
            }))}
          />
        </Panel>
        <Panel title={`Most viewed pages: ${scopeName}`}>
          <RankedList
            loading={isLoading}
            empty="No page was viewed in this period."
            rows={(data?.top_pages ?? []).map((p) => ({
              key: `${p.project}-${p.path}`,
              project: p.project,
              label: p.path,
              count: p.pageviews,
              note: `${formatNumber(p.visitors)} visitor${p.visitors === 1 ? "" : "s"}`,
            }))}
          />
        </Panel>
        <Panel title="Devices">
          <ShareList rows={data?.devices ?? []} />
        </Panel>
        <Panel title="Browsers">
          <ShareList rows={data?.browsers ?? []} />
        </Panel>
      </div>
    </div>
  );
}

function TrendBars({
  trend,
  bucket,
  scope,
  metric,
  shared,
  compact = false,
}: {
  trend: TrendPoint[];
  bucket: "hour" | "day";
  scope: Scope;
  metric: Metric;
  /** Scale against these projects too, so small charts can be compared. */
  shared?: PlatformProject[];
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...trend.flatMap((p) => (shared ?? [scope]).map((s) => p[s][metric])), 0);
  const height = compact ? "h-14" : "h-44";
  const first = trend[0];
  const last = trend[trend.length - 1];
  const point = hovered === null ? undefined : trend[hovered];

  if (!first || !last) return <div className={height} />;
  return (
    <div>
      <div className="relative" onMouseLeave={() => setHovered(null)}>
        {!compact && (
          <div className="mb-1 text-[11px] tabular-nums text-muted-foreground">
            {max > 0 ? formatNumber(max) : "Nothing recorded in this period"}
          </div>
        )}
        <div className={cn("flex items-end border-b border-border", height, !compact && "border-t border-t-border/60")}>
          {trend.map((p, i) => {
            const n = p[scope][metric];
            return (
              <div
                key={p.at}
                onMouseEnter={() => setHovered(i)}
                className={cn("flex h-full min-w-0 flex-1 items-end justify-center px-px", hovered === i && "bg-muted/60")}
              >
                <div
                  className="w-full max-w-10 rounded-t-[4px] bg-sky-600"
                  style={{ height: n > 0 ? `max(2px, ${(n / max) * 100}%)` : 0 }}
                />
              </div>
            );
          })}
        </div>
        {point && hovered !== null && (
          <div
            className="pointer-events-none absolute bottom-full z-20 mb-1 w-max rounded-md border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
            style={
              hovered < trend.length / 2
                ? { left: `${(hovered / trend.length) * 100}%` }
                : { right: `${((trend.length - 1 - hovered) / trend.length) * 100}%` }
            }
          >
            <div className="font-medium">{bucketLabel(point.at, bucket)}</div>
            {METRICS.map((m) => (
              <div key={m.value} className="mt-0.5 flex justify-between gap-4 text-muted-foreground">
                <span>{m.label}</span>
                <span className="tabular-nums text-popover-foreground">{formatNumber(point[scope][m.value])}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-muted-foreground">
        <span>{bucketLabel(first.at, bucket)}</span>
        <span>{bucketLabel(last.at, bucket)}</span>
      </div>
    </div>
  );
}

function TrendTable({ data, metric }: { data: AnalyticsOverview; metric: Metric }) {
  return (
    <details className="border-t border-border">
      <summary className="cursor-pointer px-4 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        Show as a table
      </summary>
      <div className="max-h-80 overflow-auto border-t border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className={TH}>{data.bucket === "hour" ? "Hour" : "Day"}</th>
              {PROJECTS.map((name) => (
                <th key={name} className={cn(TH, "text-right")}>
                  {PROJECT_LABEL[name]}
                </th>
              ))}
              <th className={cn(TH, "text-right")}>All</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {[...data.trend].reverse().map((p) => (
              <tr key={p.at} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-1.5 text-muted-foreground">{bucketLabel(p.at, data.bucket)}</td>
                {PROJECTS.map((name) => (
                  <td key={name} className="px-4 py-1.5 text-right">
                    {formatNumber(p[name][metric])}
                  </td>
                ))}
                <td className="px-4 py-1.5 text-right font-medium">{formatNumber(p.all[metric])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function RankedList({
  rows,
  loading,
  empty,
}: {
  rows: { key: string; project: PlatformProject; label: string; count: number; note?: string }[];
  loading: boolean;
  empty: string;
}) {
  if (rows.length === 0) {
    return <p className="px-4 py-8 text-center text-sm text-muted-foreground">{loading ? "Loading…" : empty}</p>;
  }
  const max = Math.max(...rows.map((r) => r.count));
  return (
    <ul className="divide-y divide-border/60">
      {rows.map((row) => (
        <li key={row.key} className="px-4 py-2.5 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <ProjectTag project={row.project} />
              <span className="truncate text-foreground" title={row.label}>
                {row.label}
              </span>
            </span>
            <span className="shrink-0 tabular-nums text-foreground">
              {row.note && <span className="mr-2 text-xs text-muted-foreground">{row.note}</span>}
              {formatNumber(row.count)}
            </span>
          </div>
          <Bar share={(row.count / max) * 100} />
        </li>
      ))}
    </ul>
  );
}

function ShareList({ rows }: { rows: Share[] }) {
  if (rows.length === 0) return <p className="px-4 py-8 text-center text-sm text-muted-foreground">No visitors yet.</p>;
  return (
    <ul className="divide-y divide-border/60">
      {rows.map((row) => (
        <li key={row.label} className="px-4 py-2.5 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-foreground">{row.label}</span>
            <span className="tabular-nums text-foreground">
              <span className="mr-2 text-xs text-muted-foreground">{formatNumber(row.visitors)}</span>
              {row.percentage}%
            </span>
          </div>
          <Bar share={row.percentage} />
        </li>
      ))}
    </ul>
  );
}

function Bar({ share }: { share: number }) {
  return (
    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted" aria-hidden="true">
      <div className="h-full rounded-full bg-sky-600" style={{ width: `${share}%` }} />
    </div>
  );
}
