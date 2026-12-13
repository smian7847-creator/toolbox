import Link from "next/link";
import { cn } from "cn";
import { SITE } from "@/config/site";

/** A QR finder pattern in a blue tile. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="8" fill="#2563eb" />
      <rect x="8" y="8" width="16" height="16" rx="3" fill="none" stroke="#fff" strokeWidth="3" />
      <rect x="13" y="13" width="6" height="6" rx="1" fill="#fff" />
    </svg>
  );
}

export function SiteLogo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5 text-lg font-semibold text-foreground", className)}>
      <LogoMark />
      {SITE.name}
    </Link>
  );
}
