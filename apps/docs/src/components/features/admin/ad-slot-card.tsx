"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { AdSlotInfo } from "@/types/ads";
import { cn } from "@/lib/utils/cn";
import { plural } from "./platform-ui";

interface AdSlotCardProps {
  slot: AdSlotInfo;
  onUpload: () => void;
  onToggle: (active: boolean) => Promise<void>;
  onRemove: () => Promise<void>;
}

/** The shape the ad has on the site, so the preview is cropped the same way. */
const SHAPE: Record<AdSlotInfo["orientation"], string> = {
  horizontal: "aspect-[20/3] w-full",
  vertical: "aspect-[1/3] h-full",
  box: "aspect-[6/5] h-full",
};

export function AdSlotCard({ slot, onUpload, onToggle, onRemove }: AdSlotCardProps) {
  const ad = slot.active_ad;
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const run = async (action: Promise<void>) => {
    setBusy(true);
    await action;
    setBusy(false);
    setConfirming(false);
  };

  // Uploads are stored with the server's address; use this page's origin instead
  const src = ad?.media_url.replace(/^https?:\/\/[^/]+(?=\/api\/v1\/files\/)/i, "");
  const clickRate = ad && ad.impression_count > 0 ? `${((ad.click_count / ad.impression_count) * 100).toFixed(1)}%` : "—";

  return (
    <article className="flex flex-col rounded-md border border-border bg-card">
      <div className="flex items-start justify-between gap-3 p-4 pb-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">
            <span className="mr-1.5 tabular-nums text-muted-foreground">#{slot.slot_number}</span>
            {slot.name}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{slot.placement}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              !ad ? "bg-muted-foreground/40" : ad.is_active ? "bg-emerald-500" : "bg-amber-500"
            )}
          />
          {!ad ? "Empty" : ad.is_active ? "Running" : "Paused"}
        </span>
      </div>

      <div className="flex h-32 items-center justify-center bg-muted/40 px-4 py-3">
        <div
          className={cn(
            "flex max-w-full items-center justify-center overflow-hidden rounded",
            SHAPE[slot.orientation],
            !ad && "border border-dashed border-muted-foreground/40"
          )}
        >
          {!ad ? (
            <span className="px-1 text-center text-[11px] tabular-nums text-muted-foreground">
              {slot.suggested_size.replace("x", "×")}
            </span>
          ) : ad.media_type === "video" ? (
            <video src={src} autoPlay muted loop playsInline className="h-full w-full object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={ad.headline || slot.name} className="h-full w-full object-cover" />
          )}
        </div>
      </div>

      {ad && (
        <div className="space-y-1.5 px-4 pt-3 text-xs">
          <a
            href={ad.target_url}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate text-foreground hover:underline"
            title={ad.target_url}
          >
            {ad.headline || ad.target_url}
          </a>
          <p className="tabular-nums text-muted-foreground">
            {plural(ad.impression_count, "view")} · {plural(ad.click_count, "click")} · {clickRate} click rate
          </p>
        </div>
      )}

      <div className="mt-auto flex items-center gap-1.5 p-4 pt-3">
        {confirming ? (
          <>
            <span className="mr-auto text-xs text-foreground">Remove this ad?</span>
            <Button variant="destructive" size="sm" disabled={busy} onClick={() => run(onRemove())}>
              Remove
            </Button>
            <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirming(false)}>
              Keep
            </Button>
          </>
        ) : ad ? (
          <>
            <Button variant="outline" size="sm" disabled={busy} onClick={onUpload}>
              Replace
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => run(onToggle(!ad.is_active))}>
              {ad.is_active ? "Pause" : "Resume"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto text-red-600 hover:text-red-600 dark:text-red-400 dark:hover:text-red-400"
              disabled={busy}
              onClick={() => setConfirming(true)}
            >
              Remove
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" className="w-full" onClick={onUpload}>
            Upload ad
          </Button>
        )}
      </div>
    </article>
  );
}
