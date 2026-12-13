"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adsApi } from "@/lib/api/ads";
import { toast } from "@/hooks/use-toast";
import type { AdSlotInfo } from "@/types/ads";
import { AdSlotCard } from "./ad-slot-card";
import { AdUploadModal } from "./ad-upload-modal";
import {
  Notice,
  PageHeader,
  plural,
  ProjectCards,
  ProjectTag,
  PROJECT_LABEL,
  RefreshButton,
  Segmented,
  TOOL_PROJECTS,
  toToolProject,
  type ToolProject,
} from "./platform-ui";

type Show = "all" | "filled" | "empty";
const SHOW: { value: Show; label: string }[] = [
  { value: "all", label: "All slots" },
  { value: "filled", label: "With an ad" },
  { value: "empty", label: "Empty" },
];

const SITE_URL: Record<ToolProject, string> = { docs: "/docs", media: "/media", qr: "/qr" };

export function AdminAdsView() {
  const queryClient = useQueryClient();
  const [project, setProject] = useState<ToolProject | null>(null);
  const [show, setShow] = useState<Show>("all");
  const [uploadSlot, setUploadSlot] = useState<number | null>(null);

  const { data: slots, isFetching, isError, refetch } = useQuery<AdSlotInfo[]>({
    queryKey: ["admin-slots"],
    queryFn: adsApi.getAdminSlots,
    refetchInterval: 20000,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-slots"] });
    queryClient.invalidateQueries({ queryKey: ["active-ads"] });
  };

  const change = async (action: Promise<unknown>) => {
    try {
      await action;
    } catch (error) {
      toast({ variant: "destructive", title: "That did not work", description: (error as Error).message });
    }
    invalidate();
  };

  const visible = (slots ?? []).filter((s) => show === "all" || Boolean(s.active_ad) === (show === "filled"));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ad slots"
        description="Upload a picture or video to any slot on Docs & PDF, Media Downloader or QR Forge. Empty slots take no space on the site."
      >
        <RefreshButton busy={isFetching} onClick={() => refetch()} />
      </PageHeader>

      {isError && <Notice tone="error">Could not load the ad slots. Check that the docs API is running.</Notice>}

      <ProjectCards
        selected={project}
        onSelect={(p) => setProject(toToolProject(p))}
        cards={[null, ...TOOL_PROJECTS].map((name) => {
          const own = slots?.filter((s) => !name || s.project === name);
          if (!own) return { project: name, value: "—", lines: [] };
          const views = own.reduce((total, s) => total + (s.active_ad?.impression_count ?? 0), 0);
          const clicks = own.reduce((total, s) => total + (s.active_ad?.click_count ?? 0), 0);
          return {
            project: name,
            value: `${own.filter((s) => s.active_ad?.is_active).length} / ${own.length}`,
            lines: ["slots running an ad", `${plural(views, "view")} · ${plural(clicks, "click")}`],
          };
        })}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented label="Show" options={SHOW} value={show} onChange={setShow} />
        <p className="text-xs text-muted-foreground">
          A view is counted once at least half of the ad has been on the visitor&apos;s screen.
        </p>
      </div>

      {TOOL_PROJECTS.filter((name) => !project || name === project).map((name) => {
        const own = visible.filter((s) => s.project === name);
        return (
          <section key={name} aria-labelledby={`ads-${name}`}>
            <div className="mb-3 flex items-center gap-2 border-b border-border pb-2">
              <h2 id={`ads-${name}`} className="text-sm font-semibold text-foreground">
                {PROJECT_LABEL[name]}
              </h2>
              <ProjectTag project={name} />
              <a
                href={SITE_URL[name]}
                target="_blank"
                rel="noreferrer"
                className="ml-auto text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
              >
                Open site
              </a>
            </div>
            {own.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {slots ? "No slots match this filter." : "Loading…"}
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {own.map((slot) => (
                  <AdSlotCard
                    key={slot.slot_number}
                    slot={slot}
                    onUpload={() => setUploadSlot(slot.slot_number)}
                    onToggle={(active) => change(adsApi.updateAd(slot.slot_number, { is_active: active }))}
                    onRemove={() => change(adsApi.removeAd(slot.slot_number))}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}

      {uploadSlot !== null && slots && (
        <AdUploadModal
          isOpen
          onClose={() => setUploadSlot(null)}
          slots={slots}
          defaultSlotNumber={uploadSlot}
          onSuccess={invalidate}
        />
      )}
    </div>
  );
}
