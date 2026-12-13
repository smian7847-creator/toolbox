import { env } from "@/lib/env";

/**
 * Every place the site shows a Google AdSense unit. Each placement maps to
 * its own ad unit id (created in AdSense -> Ads -> By ad unit) so earnings
 * can be compared per position. A placement without a slot id is simply
 * skipped in production.
 *
 * Placements are deliberately kept away from the generator's download
 * buttons — AdSense policy prohibits layouts that invite accidental clicks.
 */
export type AdPlacement = "home-top" | "home-middle" | "create" | "guide" | "content";

/** Slot numbers in the ToolBox admin portal (docs-api STANDARD_SLOTS). */
export const PLATFORM_SLOTS: Record<AdPlacement, number> = {
  "home-top": 14,
  "home-middle": 15,
  create: 16,
  guide: 17,
  content: 18,
};

export const ADSENSE_CLIENT_ID = env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

export const AD_SLOTS: Record<AdPlacement, string | undefined> = {
  "home-top": env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP,
  "home-middle": env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_MIDDLE,
  create: env.NEXT_PUBLIC_ADSENSE_SLOT_CREATE,
  guide: env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT,
  content: env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT,
};

/** `ca-pub-123` -> `pub-123`, the form ads.txt and the verification meta tag use. */
export function publisherId(clientId: string): string {
  return clientId.replace(/^ca-/, "");
}
