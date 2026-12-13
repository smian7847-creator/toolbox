"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { adminToolsApi, type AdminToolsResponse } from "@/lib/api/admin-tools";
import { cn } from "@/lib/utils/cn";
import {
  formatDuration,
  formatNumber,
  formatRate,
  Notice,
  PageHeader,
  ProjectCards,
  ProjectTag,
  RefreshButton,
  SearchBox,
  Segmented,
  TableMessage,
  TD,
  TH,
  timeAgo,
  TOOL_PROJECTS,
  toToolProject,
  type ToolProject,
} from "./platform-ui";

const RANGES = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];
type Sort = "used" | "name" | "failed";
const SORTS: { value: Sort; label: string }[] = [
  { value: "used", label: "Most used" },
  { value: "failed", label: "Most failures" },
  { value: "name", label: "Name" },
];

export function AdminToolsView() {
  const [days, setDays] = useState(30);
  const [project, setProject] = useState<ToolProject | null>(null);
  const [sort, setSort] = useState<Sort>("used");
  const [search, setSearch] = useState("");

  const { data, isLoading, isFetching, isError, refetch } = useQuery<AdminToolsResponse>({
    queryKey: ["admin-tools", days],
    queryFn: () => adminToolsApi.list(days),
    refetchInterval: 20000,
    placeholderData: (previous) => previous,
  });

  const tools = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (data?.tools ?? [])
      .filter((t) => (!project || t.project === project) && (!needle || t.name.toLowerCase().includes(needle)))
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        const difference = sort === "failed" ? b.failed - a.failed : b.runs - a.runs;
        return difference || a.name.localeCompare(b.name);
      });
  }, [data, project, search, sort]);

  return (
    <div className="space-y-6">
      <PageHeader title="Tools" description="All tools on the three sites, how often they run and how often they fail.">
        <Segmented label="Time range" options={RANGES} value={days} onChange={setDays} />
        <RefreshButton busy={isFetching} onClick={() => refetch()} />
      </PageHeader>

      {isError && <Notice tone="error">Could not load the tools. Check that the docs API is running.</Notice>}

      <ProjectCards
        selected={project}
        onSelect={(p) => setProject(toToolProject(p))}
        cards={[null, ...TOOL_PROJECTS].map((name) => {
          const rows = data?.projects.filter((p) => !name || p.project === name);
          if (!rows) return { project: name, value: "—", lines: [] };
          const sum = (key: "tools" | "used" | "runs" | "failed") => rows.reduce((total, p) => total + p[key], 0);
          return {
            project: name,
            value: formatNumber(sum("tools")),
            lines: [
              `tools · ${formatNumber(sum("used"))} used`,
              <>
                {formatNumber(sum("runs"))} runs ·{" "}
                <span className={cn(sum("failed") > 0 && "font-medium text-red-600 dark:text-red-400")}>
                  {formatNumber(sum("failed"))} failed
                </span>
              </>,
            ],
          };
        })}
      />

      <section aria-label="Tools" className="rounded-md border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
          <Segmented label="Sort by" options={SORTS} value={sort} onChange={setSort} />
          <span className="ml-auto text-xs tabular-nums text-muted-foreground">
            {data ? `${formatNumber(tools.length)} tools` : ""}
          </span>
          <SearchBox value={search} onChange={setSearch} placeholder="Tool name" />
        </div>
        <div className="relative overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className={TH}>Project</th>
                <th className={TH}>Tool</th>
                <th className={cn(TH, "text-right")}>Runs</th>
                <th className={cn(TH, "text-right")}>Failed</th>
                <th className={cn(TH, "text-right")}>Success rate</th>
                <th className={cn(TH, "text-right")}>Average time</th>
                <th className={TH}>Last used</th>
                <th className={TH}>
                  <span className="sr-only">Links</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {!data && <TableMessage columns={8}>{isLoading ? "Loading…" : "Nothing to show."}</TableMessage>}
              {data && tools.length === 0 && <TableMessage columns={8}>No tool has that name.</TableMessage>}
              {tools.map((tool) => (
                <tr key={tool.id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                  <td className={TD}>
                    <ProjectTag project={tool.project} />
                  </td>
                  <td className={cn(TD, "whitespace-nowrap text-foreground")}>{tool.name}</td>
                  <td className={cn(TD, "text-right tabular-nums", tool.runs === 0 && "text-muted-foreground")}>
                    {formatNumber(tool.runs)}
                  </td>
                  <td
                    className={cn(TD, "text-right tabular-nums text-muted-foreground", tool.failed > 0 && "text-red-600 dark:text-red-400")}
                  >
                    {formatNumber(tool.failed)}
                  </td>
                  <td className={cn(TD, "text-right tabular-nums text-muted-foreground")}>
                    {formatRate(tool.success_rate)}
                  </td>
                  <td className={cn(TD, "text-right tabular-nums text-muted-foreground")}>
                    {formatDuration(tool.avg_seconds)}
                  </td>
                  <td className={cn(TD, "whitespace-nowrap text-muted-foreground")}>
                    {timeAgo(tool.last_used_at, "Not used")}
                  </td>
                  <td className={cn(TD, "whitespace-nowrap text-right text-xs font-medium")}>
                    {tool.runs > 0 && (
                      <Link
                        href={`/admin/operations?project=${tool.project}&tool=${tool.id}`}
                        className="mr-4 text-muted-foreground hover:text-foreground hover:underline"
                      >
                        View runs
                      </Link>
                    )}
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
                    >
                      Open <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
