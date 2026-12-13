"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RotateCw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import {
  adminOperationsApi,
  type Operation,
  type OperationsResponse,
  type OperationStatus,
} from "@/lib/api/admin-operations";
import { cn } from "@/lib/utils/cn";
import {
  formatBytes,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatRate,
  Notice,
  PageHeader,
  Pager,
  ProjectCards,
  ProjectTag,
  RefreshButton,
  SearchBox,
  Segmented,
  TableMessage,
  TD,
  TH,
  TOOL_PROJECTS,
  toToolProject,
  useDelayed,
  type ToolProject,
} from "./platform-ui";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "active", label: "Running" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Not finished" },
];
const STATUS: Record<OperationStatus, { label: string; dot: string }> = {
  completed: { label: "Completed", dot: "bg-emerald-500" },
  processing: { label: "Running", dot: "bg-sky-500" },
  pending: { label: "Waiting", dot: "bg-amber-500" },
  failed: { label: "Failed", dot: "bg-destructive" },
  cancelled: { label: "Not finished", dot: "bg-muted-foreground/50" },
};

export function AdminOperationsView() {
  const params = useSearchParams();
  const queryClient = useQueryClient();
  const [project, setProject] = useState<ToolProject | null>(() => toToolProject(params.get("project")));
  const [tool, setTool] = useState<string | null>(() => params.get("tool"));
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const query = useDelayed(search.trim());
  const [page, setPage] = useState(1);
  const [confirming, setConfirming] = useState<string | null>(null);

  useEffect(() => setPage(1), [project, tool, status, query]);

  const { data, isLoading, isFetching, isError, refetch } = useQuery<OperationsResponse>({
    queryKey: ["admin-operations", project, tool, status, query, page],
    queryFn: () =>
      adminOperationsApi.list({
        project: project ?? undefined,
        tool: tool ?? undefined,
        status: status || undefined,
        q: query || undefined,
        page,
        page_size: 20,
      }),
    refetchInterval: 10000,
    placeholderData: (previous) => previous,
  });

  const settle = {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-operations"] }),
    onError: (error: Error) => toast({ variant: "destructive", title: "That did not work", description: error.message }),
  };
  const retry = useMutation({ mutationFn: adminOperationsApi.retry, ...settle });
  const remove = useMutation({
    mutationFn: adminOperationsApi.delete,
    ...settle,
    onSettled: () => setConfirming(null),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations"
        description="Every PDF job, media download and QR code. The list refreshes every 10 seconds."
      >
        <RefreshButton busy={isFetching} onClick={() => refetch()} />
      </PageHeader>

      {isError && <Notice tone="error">Could not load operations. Check that the docs API is running.</Notice>}
      {data && !data.media_available && (
        <Notice>
          The Media Downloader API is not answering, so downloads are shown without live progress and cannot be run again
          or deleted.
        </Notice>
      )}

      <ProjectCards
        selected={project}
        onSelect={(p) => {
          setProject(toToolProject(p));
          setTool(null);
        }}
        cards={[null, ...TOOL_PROJECTS].map((name) => {
          const s = name ? data?.projects.find((p) => p.project === name) : data?.total_stats;
          return {
            project: name,
            value: s ? formatNumber(s.total) : "—",
            lines: s
              ? [
                  <>
                    {formatRate(s.success_rate)} successful ·{" "}
                    <span className={cn(s.failed > 0 && "font-medium text-red-600 dark:text-red-400")}>
                      {formatNumber(s.failed)} failed
                    </span>
                  </>,
                  name === "qr"
                    ? "Made in the visitor's browser"
                    : `${formatNumber(s.active)} running · ${formatBytes(s.output_bytes)} produced`,
                ]
              : [],
          };
        })}
      />

      <section aria-label="Operations" className="rounded-md border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
          <Segmented label="Status" options={STATUS_FILTERS} value={status} onChange={setStatus} />
          {tool && (
            <button
              type="button"
              onClick={() => setTool(null)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-muted/50 px-2.5 text-xs text-foreground hover:bg-muted"
            >
              Tool: {tool.replace(/_/g, " ")}
              <X className="h-3 w-3" aria-label="Remove tool filter" />
            </button>
          )}
          <span className="ml-auto text-xs tabular-nums text-muted-foreground">
            {data ? `${formatNumber(data.total)} found` : ""}
          </span>
          <SearchBox value={search} onChange={setSearch} placeholder="File, site, tool or email" />
        </div>

        <div className="relative overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className={TH}>Time</th>
                <th className={TH}>Project</th>
                <th className={TH}>Tool</th>
                <th className={TH}>Result</th>
                <th className={TH}>User</th>
                <th className={TH}>Status</th>
                <th className={cn(TH, "text-right")}>Size</th>
                <th className={cn(TH, "text-right")}>Took</th>
                <th className={TH}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {!data && <TableMessage columns={9}>{isLoading ? "Loading…" : "Nothing to show."}</TableMessage>}
              {data?.items.length === 0 && <TableMessage columns={9}>No operations match these filters.</TableMessage>}
              {data?.items.map((op) => (
                <OperationRow
                  key={`${op.project}-${op.id}`}
                  op={op}
                  busy={retry.isPending || remove.isPending}
                  confirming={confirming === op.id}
                  onConfirm={setConfirming}
                  onRetry={() => retry.mutate(op)}
                  onDelete={() => remove.mutate(op)}
                />
              ))}
            </tbody>
          </table>
        </div>
        {data && <Pager page={data.page} totalPages={data.total_pages} onChange={setPage} />}
      </section>
    </div>
  );
}

function OperationRow({
  op,
  busy,
  confirming,
  onConfirm,
  onRetry,
  onDelete,
}: {
  op: Operation;
  busy: boolean;
  confirming: boolean;
  onConfirm: (id: string | null) => void;
  onRetry: () => void;
  onDelete: () => void;
}) {
  const status = STATUS[op.status];
  return (
    <tr className="border-b border-border/60 last:border-0 hover:bg-muted/40">
      <td className={cn(TD, "whitespace-nowrap tabular-nums text-muted-foreground")}>{formatDateTime(op.created_at)}</td>
      <td className={TD}>
        <ProjectTag project={op.project} />
      </td>
      <td className={cn(TD, "whitespace-nowrap text-foreground")}>{op.tool_name}</td>
      <td className={cn(TD, "max-w-[12rem]")}>
        <div className="truncate text-foreground" title={op.name ?? undefined}>
          {op.name ?? "—"}
        </div>
        {op.error && (
          <div className="truncate text-xs text-red-600 dark:text-red-400" title={op.error}>
            {op.error}
          </div>
        )}
      </td>
      <td className={cn(TD, "max-w-[11rem] truncate")}>
        {op.actor_email ?? (
          <span className="text-muted-foreground">
            {op.visitor_id ? `Visitor ${op.visitor_id.slice(0, 8)}` : "Guest"}
          </span>
        )}
      </td>
      <td className={cn(TD, "whitespace-nowrap")}>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", status.dot)} />
          {status.label}
          {op.status === "processing" && op.progress !== null && (
            <span className="tabular-nums text-muted-foreground">{op.progress}%</span>
          )}
        </span>
      </td>
      <td className={cn(TD, "whitespace-nowrap text-right tabular-nums text-muted-foreground")}>
        {formatBytes(op.size_bytes)}
      </td>
      <td className={cn(TD, "whitespace-nowrap text-right tabular-nums text-muted-foreground")}>
        {formatDuration(op.duration_seconds)}
      </td>
      <td className={cn(TD, "whitespace-nowrap text-right")}>
        {confirming ? (
          <span className="inline-flex gap-1.5">
            <Button variant="destructive" size="sm" disabled={busy} onClick={onDelete}>
              Delete
            </Button>
            <Button variant="outline" size="sm" disabled={busy} onClick={() => onConfirm(null)}>
              Keep
            </Button>
          </span>
        ) : (
          <span className="inline-flex gap-1">
            {op.can_retry && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                disabled={busy}
                onClick={onRetry}
                title="Run again"
                aria-label="Run again"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </Button>
            )}
            {op.can_delete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                disabled={busy}
                onClick={() => onConfirm(op.id)}
                title="Delete"
                aria-label="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </span>
        )}
      </td>
    </tr>
  );
}
