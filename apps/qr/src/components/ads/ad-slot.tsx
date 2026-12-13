"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { ADSENSE_CLIENT_ID, AD_SLOTS, PLATFORM_SLOTS, type AdPlacement } from "@/config/ads";
import { PlatformAdBanner, usePlatformAd } from "@/components/ads/platform-ad";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdShape = "horizontal" | "rectangle";

interface AdSlotProps {
  placement: AdPlacement;
  /** Reserves space up front so the page doesn't jump when the ad loads (CLS). */
  shape?: AdShape;
  className?: string;
}

const RESERVED_HEIGHT: Record<AdShape, string> = {
  horizontal: "min-h-[100px] sm:min-h-[90px]",
  rectangle: "min-h-[250px]",
};

/**
 * One ad position. An ad uploaded in the ToolBox admin portal always wins;
 * otherwise this is a responsive Google AdSense unit. Renders:
 * - the admin portal's ad, when its slot has one running;
 * - the real `<ins class="adsbygoogle">` once a client id and this
 *   placement's slot id are configured;
 * - a dashed, labeled placeholder in development when they aren't, so the
 *   layout can be reviewed before AdSense approval;
 * - nothing at all in production when they aren't.
 */
export function AdSlot({ placement, shape = "horizontal", className }: AdSlotProps) {
  const slotId = AD_SLOTS[placement];
  const isConfigured = Boolean(ADSENSE_CLIENT_ID && slotId);
  const platformAd = usePlatformAd(PLATFORM_SLOTS[placement]);

  if (platformAd) {
    return (
      <PlatformAdBanner ad={platformAd} shape={shape === "rectangle" ? "box" : "banner"} className={className} />
    );
  }
  // Wait for the answer so AdSense is not loaded and then swapped out
  if (platformAd === undefined && isConfigured) return null;

  if (!isConfigured) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <AdFrame className={className}>
        <div
          className={cn(
            "flex w-full items-center justify-center rounded-lg border border-dashed border-input bg-subtle text-center text-xs text-faint",
            RESERVED_HEIGHT[shape],
          )}
        >
          <span>
            Ad slot <code className="font-mono">{placement}</code> (shown in development only)
          </span>
        </div>
      </AdFrame>
    );
  }

  return (
    <AdFrame className={className}>
      <AdUnit key={placement} clientId={ADSENSE_CLIENT_ID!} slotId={slotId!} shape={shape} />
    </AdFrame>
  );
}

function AdFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <aside aria-label="Advertisement" className={cn("w-full", className)}>
      <p className="mb-1 text-center text-[11px] text-faint">Advertisement</p>
      {children}
    </aside>
  );
}

function AdUnit({ clientId, slotId, shape }: { clientId: string; slotId: string; shape: AdShape }) {
  const pathname = usePathname();
  const insRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    // Client-side navigation keeps the layout mounted, so each new page
    // needs its own push; pushing twice into the same <ins> throws.
    const ins = insRef.current;
    if (!ins || ins.getAttribute("data-adsbygoogle-status")) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers and not-yet-approved sites end up here; the reserved
      // space just stays empty.
    }
  }, [pathname]);

  return (
    <ins
      key={pathname}
      ref={insRef}
      className={cn("adsbygoogle block w-full", RESERVED_HEIGHT[shape])}
      data-ad-client={clientId}
      data-ad-slot={slotId}
      data-ad-format={shape === "rectangle" ? "rectangle" : "auto"}
      data-full-width-responsive="true"
    />
  );
}
