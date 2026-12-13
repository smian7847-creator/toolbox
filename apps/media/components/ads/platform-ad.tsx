"use client";

/**
 * An ad from the ToolBox admin portal (Admin > Ad Slots). Renders nothing
 * while the slot is empty, so pages keep their normal layout.
 *
 * The same file is copied into the media and QR apps because the apps do not
 * share a package. The docs app has its own version (ad-banner-slot.tsx).
 */
import { useEffect, useRef, useState } from "react";

export interface PlatformAdData {
  id: string;
  slot_number: number;
  slot_name: string;
  media_type: "image" | "video";
  media_url: string;
  target_url: string;
  headline: string | null;
  badge_text: string | null;
}

const CACHE_MS = 60_000;
let cached: { at: number; ads: Promise<Record<string, PlatformAdData>> } | null = null;

function loadAds(): Promise<Record<string, PlatformAdData>> {
  if (!cached || Date.now() - cached.at > CACHE_MS) {
    cached = {
      at: Date.now(),
      ads: fetch("/api/v1/ads/active")
        .then((res) => (res.ok ? (res.json() as Promise<Record<string, PlatformAdData>>) : {}))
        .catch(() => ({})),
    };
  }
  return cached.ads;
}

/** The ad running in a slot: undefined while loading, null when it is empty. */
export function usePlatformAd(slot: number): PlatformAdData | null | undefined {
  const [ad, setAd] = useState<PlatformAdData | null>();
  useEffect(() => {
    let active = true;
    void loadAds().then((ads) => {
      if (active) setAd(ads[String(slot)] ?? null);
    });
    return () => {
      active = false;
    };
  }, [slot]);
  return ad;
}

function report(slot: number, kind: "view" | "click") {
  void fetch(`/api/v1/ads/${slot}/${kind}`, { method: "POST", keepalive: true }).catch(() => undefined);
}

export function PlatformAdBanner({
  ad,
  shape = "banner",
  className = "",
}: {
  ad: PlatformAdData;
  shape?: "banner" | "box";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { id, slot_number: slot } = ad;

  // Count a view once at least half of the ad has been on screen
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          report(slot, "view");
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [id, slot]);

  // Uploads are stored with the server's address; use this page's origin instead
  const src = ad.media_url.replace(/^https?:\/\/[^/]+(?=\/api\/v1\/files\/)/i, "");
  const media = "absolute inset-0 h-full w-full object-cover";

  return (
    <aside ref={ref} aria-label="Advertisement" className={`w-full ${className}`}>
      <a
        href={ad.target_url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        onClick={() => report(slot, "click")}
        className={`relative block w-full overflow-hidden rounded-xl border border-black/10 bg-black/5 dark:border-white/10 ${
          shape === "box" ? "aspect-[6/5]" : "h-[120px] sm:h-[180px]"
        }`}
      >
        {ad.media_type === "video" ? (
          <video src={src} autoPlay muted loop playsInline preload="metadata" className={media} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={ad.headline || ad.slot_name} className={media} />
        )}
        <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">
          {ad.badge_text || "Sponsored"}
        </span>
        {ad.headline && (
          <span className="absolute inset-x-0 bottom-0 truncate bg-black/70 px-3 py-2 text-left text-sm font-medium text-white">
            {ad.headline}
          </span>
        )}
      </a>
    </aside>
  );
}

export function PlatformAd({
  slot,
  shape,
  className,
}: {
  slot: number;
  shape?: "banner" | "box";
  className?: string;
}) {
  const ad = usePlatformAd(slot);
  return ad ? <PlatformAdBanner ad={ad} shape={shape} className={className} /> : null;
}
