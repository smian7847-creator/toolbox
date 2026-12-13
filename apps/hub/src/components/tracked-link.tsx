"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackPlatformEvent } from "./platform-events";

/** Plain anchor that records which product a visitor opened from the hub. */
export function TrackedLink({
  tool,
  onClick,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { tool: string }) {
  return (
    <a
      {...props}
      onClick={(e) => {
        trackPlatformEvent("hub", "tool_opened", { tool });
        onClick?.(e);
      }}
    />
  );
}
