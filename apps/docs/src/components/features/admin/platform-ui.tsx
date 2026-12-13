"use client";

/** Pieces shared by the admin screens, so every project looks the same everywhere. */

import { ChevronLeft, ChevronRight, RefreshCw, Search } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlatformProject } from "@/lib/api/admin-activity";
import { cn } from "@/lib/utils/cn";

/** The three products. The hub only links to them, so it has no tools or jobs. */
export type ToolProject = Exclude<PlatformProject, "hub">;

export const TOOL_PROJECTS: ToolProject[] = ["docs", "media", "qr"];

export function toToolProject(value: string | null): ToolProject | null {
  return TOOL_PROJECTS.find((p) => p === value) ?? null;
}

/** The value once it has stopped changing, so typing does not send a request per key. */
export function useDelayed<T>(value: T, ms = 300): T {
  const [delayed, setDelayed] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDelayed(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return delayed;
}

export const PROJECT_LABEL: Record<PlatformProject, string> = {
  docs: "Docs & PDF",
  media: "Media Downloader",
  qr: "QR Forge",
  hub: "Home page",
};

const PROJECT_TAG: Record<PlatformProject, string> = {
  docs: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400",
  media: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  qr: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  hub: "border-zinc-500/30 bg-zinc-500/10 text-zinc-600 dark:text-zinc-300",
};

export function formatNumber(n: number) {
  return n.toLocaleString("en-US");
}

export function plural(n: number, word: string) {
  return `${formatNumber(n)} ${word}${n === 1 ? "" : "s"}`;
}

export function formatRate(rate: number | null) {
  return rate === null ? "—" : `${rate}%`;
}

export function formatDuration(seconds: number | null) {
  if (seconds === null) return "—";
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
}

export function formatBytes(bytes: number | null) {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDateTime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string | null, never = "Never") {
  if (!iso) return never;
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return `${Math.floor(seconds / 86400)} d ago`;
}

export function ProjectTag({ project }: { project: PlatformProject }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
        PROJECT_TAG[project]
      )}
    >
      {project === "hub" ? "home" : project}
    </span>
  );
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function RefreshButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick} disabled={busy}>
      <RefreshCw className={cn("mr-1.5 h-3.5 w-3.5", busy && "animate-spin")} />
      Refresh
    </Button>
  );
}

/** A row of mutually exclusive choices. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex max-w-full overflow-x-auto rounded-md border border-border" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "whitespace-nowrap px-3 py-1.5 text-xs font-medium transition-colors",
            option.value === value
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export interface ProjectCard {
  project: PlatformProject | null;
  value: string;
  lines: ReactNode[];
}

/** One card per project; choosing a card filters the rest of the screen. */
export function ProjectCards({
  cards,
  selected,
  onSelect,
}: {
  cards: ProjectCard[];
  selected: PlatformProject | null;
  onSelect: (project: PlatformProject | null) => void;
}) {
  return (
    <section
      aria-label="Projects"
      className={cn(
        "grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2",
        cards.length > 4 ? "max-lg:[&>:first-child]:col-span-full lg:grid-cols-5" : "lg:grid-cols-4"
      )}
    >
      {cards.map((card) => {
        const active = selected === card.project;
        return (
          <button
            key={card.project ?? "all"}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(active ? null : card.project)}
            className={cn(
              "bg-card p-4 text-left transition-colors hover:bg-muted/50",
              active && "bg-muted/60 shadow-[inset_0_2px_0] shadow-foreground"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {card.project ? PROJECT_LABEL[card.project] : "All projects"}
              </span>
              {card.project && <ProjectTag project={card.project} />}
            </div>
            <div className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{card.value}</div>
            {card.lines.map((line, i) => (
              <div key={i} className="mt-1 text-xs text-muted-foreground">
                {line}
              </div>
            ))}
          </button>
        );
      })}
    </section>
  );
}

export function Panel({
  title,
  aside,
  className,
  children,
}: {
  title: ReactNode;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("rounded-md border border-border bg-card", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Notice({ tone = "warning", children }: { tone?: "warning" | "error"; children: ReactNode }) {
  return (
    <div
      role="status"
      className={cn(
        "rounded-md border px-4 py-3 text-sm",
        tone === "error"
          ? "border-destructive/40 bg-destructive/5 text-red-600 dark:text-red-400"
          : "border-amber-500/40 bg-amber-500/5 text-amber-800 dark:text-amber-300"
      )}
    >
      {children}
    </div>
  );
}

export function SearchBox({
  value,
  placeholder,
  onChange,
}: {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={value}
        aria-label={placeholder}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-8 w-60 pl-8 text-xs"
      />
    </div>
  );
}

export const TH = "whitespace-nowrap px-3 py-2 font-medium first:pl-4 last:pr-4";
export const TD = "px-3 py-2.5 first:pl-4 last:pr-4";

export function TableMessage({ columns, children }: { columns: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={columns} className="px-4 py-10 text-center text-sm text-muted-foreground">
        {children}
      </td>
    </tr>
  );
}

export function Pager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
      <span>
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-1.5">
        <Button variant="outline" size="sm" aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
