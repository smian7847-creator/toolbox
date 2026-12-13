import { env } from "@/lib/env";

/**
 * Brand details in one place. The name is a placeholder, so renaming the
 * product should only mean editing this file (and `public/` assets).
 */
export const SITE = {
  name: "QRForge",
  description:
    "Free QR code generator and maker: create a QR code for a link, Wi-Fi network, contact card and more. Add a logo, pick colors, and download PNG or SVG. No sign-up, no watermark.",
  url: env.NEXT_PUBLIC_APP_URL,
  /** Shown on the privacy/terms pages. Replace with a real inbox before launch. */
  contactEmail: "hello@example.com",
} as const;

export const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/create", label: "Generator" },
  { href: "/qr", label: "QR types" },
  { href: "/faq", label: "FAQ" },
] as const;
