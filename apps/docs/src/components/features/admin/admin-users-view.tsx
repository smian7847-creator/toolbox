"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { adminUsersApi, type AdminAccount } from "@/lib/api/admin-users";
import { cn } from "@/lib/utils/cn";
import {
  formatDateTime,
  formatNumber,
  Notice,
  PageHeader,
  Pager,
  plural,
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
  useDelayed,
  type ToolProject,
} from "./platform-ui";

type Tab = "accounts" | "visitors";
const TABS: { value: Tab; label: string }[] = [
  { value: "accounts", label: "Accounts" },
  { value: "visitors", label: "Visitors" },
];

export function AdminUsersView() {
  const queryClient = useQueryClient();
  const [project, setProject] = useState<ToolProject | null>(null);
  const [tab, setTab] = useState<Tab>("accounts");
  const [search, setSearch] = useState("");
  const query = useDelayed(search.trim());
  const [page, setPage] = useState(1);

  useEffect(() => setPage(1), [project, tab, query]);

  const { data: summary, isFetching, isError } = useQuery({
    queryKey: ["admin-users", "summary"],
    queryFn: adminUsersApi.summary,
    refetchInterval: 15000,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="People with an account, and visitors who use the sites without one. Visitor numbers cover the last 30 days."
      >
        <RefreshButton busy={isFetching} onClick={() => queryClient.invalidateQueries({ queryKey: ["admin-users"] })} />
      </PageHeader>

      {isError && <Notice tone="error">Could not load users. Check that the docs API is running.</Notice>}
      {summary?.projects.some((p) => p.accounts === null) && (
        <Notice>The Media Downloader API is not answering, so its accounts are missing from this page.</Notice>
      )}

      <ProjectCards
        selected={project}
        onSelect={(p) => {
          setProject(toToolProject(p));
          // QR Forge has no accounts to list
          if (p === "qr") setTab("visitors");
        }}
        cards={[null, ...TOOL_PROJECTS].map((name) => {
          if (!summary) return { project: name, value: "—", lines: [] };
          const row = summary.projects.find((p) => p.project === name);
          if (!row) {
            const accounts = summary.projects.reduce((total, p) => total + (p.accounts ?? 0), 0);
            return {
              project: null,
              value: formatNumber(summary.visitors),
              lines: ["visitors", `${plural(accounts, "account")} · ${plural(summary.admins, "admin")}`],
            };
          }
          return {
            project: name,
            value: formatNumber(row.visitors),
            lines: [
              "visitors",
              name === "qr"
                ? "No accounts, works without sign-in"
                : row.accounts === null
                  ? "Accounts not available"
                  : plural(row.accounts, "account"),
            ],
          };
        })}
      />

      <section aria-label="Users" className="rounded-md border border-border bg-card">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
          <Segmented label="List" options={TABS} value={tab} onChange={setTab} />
          {tab === "accounts" && project !== "qr" && (
            <SearchBox value={search} onChange={setSearch} placeholder="Email or name" />
          )}
        </div>
        {tab === "visitors" ? (
          <Visitors project={project} page={page} onPage={setPage} />
        ) : project === "qr" ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">
            QR Forge has no accounts. Open Visitors to see who uses it.
          </p>
        ) : (
          <Accounts project={project} query={query} page={page} onPage={setPage} />
        )}
      </section>
    </div>
  );
}

function Accounts({
  project,
  query,
  page,
  onPage,
}: {
  project: "docs" | "media" | null;
  query: string;
  page: number;
  onPage: (page: number) => void;
}) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", "accounts", project, query, page],
    queryFn: () => adminUsersApi.accounts({ project: project ?? undefined, q: query || undefined, page }),
    placeholderData: (previous) => previous,
  });

  const settle = {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
    onError: (error: Error) => toast({ variant: "destructive", title: "That did not work", description: error.message }),
  };
  const role = useMutation({
    mutationFn: (u: AdminAccount) => adminUsersApi.updateRole(u.id, u.role === "admin" ? "user" : "admin"),
    ...settle,
  });
  const status = useMutation({
    mutationFn: (u: AdminAccount) => adminUsersApi.updateStatus(u.id, !u.is_active),
    ...settle,
  });
  const remove = useMutation({ mutationFn: adminUsersApi.delete, ...settle, onSettled: () => setConfirming(null) });
  const busy = role.isPending || status.isPending || remove.isPending;

  return (
    <>
      <div className="relative overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className={TH}>Project</th>
              <th className={TH}>Name</th>
              <th className={TH}>Email</th>
              <th className={TH}>Role</th>
              <th className={TH}>Signs in with</th>
              <th className={cn(TH, "text-right")}>Files</th>
              <th className={TH}>Joined</th>
              <th className={TH}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {!data && <TableMessage columns={8}>{isLoading ? "Loading…" : "Could not load accounts."}</TableMessage>}
            {data?.items.length === 0 && (
              <TableMessage columns={8}>{query ? "No account matches that search." : "No accounts yet."}</TableMessage>
            )}
            {data?.items.map((u) => (
              <tr key={`${u.project}-${u.id}`} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                <td className={TD}>
                  <ProjectTag project={u.project} />
                </td>
                <td className={cn(TD, "max-w-[12rem] truncate text-foreground")}>{u.name}</td>
                <td className={cn(TD, "max-w-[16rem] truncate text-foreground")}>{u.email}</td>
                <td className={cn(TD, "whitespace-nowrap")}>
                  {u.role === "admin" ? <span className="font-medium text-foreground">Admin</span> : "User"}
                  {!u.is_active && <span className="ml-2 text-xs font-medium text-red-600 dark:text-red-400">Blocked</span>}
                </td>
                <td className={cn(TD, "text-muted-foreground")}>{u.provider}</td>
                <td className={cn(TD, "text-right tabular-nums text-muted-foreground")}>{formatNumber(u.operations)}</td>
                <td className={cn(TD, "whitespace-nowrap text-muted-foreground")}>
                  {u.created_at
                    ? new Date(u.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </td>
                <td className={cn(TD, "whitespace-nowrap text-right")}>
                  {u.is_protected ? (
                    <span className="text-xs text-muted-foreground">Protected</span>
                  ) : confirming === u.id ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Button variant="destructive" size="sm" disabled={busy} onClick={() => remove.mutate(u)}>
                        Delete account
                      </Button>
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirming(null)}>
                        Keep
                      </Button>
                    </span>
                  ) : (
                    <span className="inline-flex gap-1">
                      {u.project === "docs" && (
                        <>
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => role.mutate(u)}>
                            {u.role === "admin" ? "Make user" : "Make admin"}
                          </Button>
                          <Button variant="ghost" size="sm" disabled={busy} onClick={() => status.mutate(u)}>
                            {u.is_active ? "Block" : "Unblock"}
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-600 dark:text-red-400 dark:hover:text-red-400"
                        disabled={busy}
                        onClick={() => setConfirming(u.id)}
                      >
                        Delete
                      </Button>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && <Pager page={data.page} totalPages={data.total_pages} onChange={onPage} />}
    </>
  );
}

function Visitors({
  project,
  page,
  onPage,
}: {
  project: ToolProject | null;
  page: number;
  onPage: (page: number) => void;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", "visitors", project, page],
    queryFn: () => adminUsersApi.visitors({ project: project ?? undefined, page }),
    refetchInterval: 15000,
    placeholderData: (previous) => previous,
  });
  return (
    <>
      <div className="relative overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className={TH}>Visitor</th>
              <th className={TH}>Sites used</th>
              <th className={cn(TH, "text-right")}>Page views</th>
              <th className={cn(TH, "text-right")}>Files &amp; codes</th>
              <th className={TH}>Device</th>
              <th className={TH}>First seen</th>
              <th className={TH}>Last seen</th>
            </tr>
          </thead>
          <tbody>
            {!data && <TableMessage columns={7}>{isLoading ? "Loading…" : "Could not load visitors."}</TableMessage>}
            {data?.items.length === 0 && <TableMessage columns={7}>No visitors in the last 30 days.</TableMessage>}
            {data?.items.map((v) => (
              <tr key={v.visitor_id} className="border-b border-border/60 last:border-0 hover:bg-muted/40">
                <td className={cn(TD, "max-w-[16rem] truncate text-foreground")} title={v.visitor_id}>
                  {v.email ?? `Visitor ${v.visitor_id.slice(0, 8)}`}
                </td>
                <td className={TD}>
                  <span className="flex gap-1">
                    {v.projects.map((p) => (
                      <ProjectTag key={p} project={p} />
                    ))}
                  </span>
                </td>
                <td className={cn(TD, "text-right tabular-nums")}>{formatNumber(v.pageviews)}</td>
                <td className={cn(TD, "text-right tabular-nums")}>{formatNumber(v.operations)}</td>
                <td className={cn(TD, "whitespace-nowrap text-muted-foreground")}>
                  {v.device} · {v.browser}
                </td>
                <td className={cn(TD, "whitespace-nowrap tabular-nums text-muted-foreground")}>
                  {formatDateTime(v.first_seen)}
                </td>
                <td className={cn(TD, "whitespace-nowrap text-muted-foreground")}>{timeAgo(v.last_seen)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && <Pager page={data.page} totalPages={data.total_pages} onChange={onPage} />}
    </>
  );
}
