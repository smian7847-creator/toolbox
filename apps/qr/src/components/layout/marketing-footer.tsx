import Link from "next/link";
import { QR_TYPES } from "@/constants/qr-types";
import { SITE } from "@/config/site";
import { SiteLogo } from "./site-logo";

const COLUMNS = [
  {
    title: "QR code generator",
    links: QR_TYPES.slice(0, 5).map((qrType) => ({
      href: `/create?type=${qrType.value}`,
      label: `${qrType.label} QR code`,
    })),
  },
  {
    title: "More types",
    links: QR_TYPES.slice(5).map((qrType) => ({
      href: `/create?type=${qrType.value}`,
      label: `${qrType.label} QR code`,
    })),
  },
  {
    title: "Help",
    links: [
      { href: "/qr", label: "QR code types" },
      { href: "/faq", label: "FAQ" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of use" },
    ],
  },
] as const;

export function MarketingFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <SiteLogo />
          <p className="max-w-xs text-sm text-muted-foreground">
            The free QR code generator. No sign-up, no watermark, and your codes never expire.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-sm font-semibold text-foreground">{column.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted-foreground hover:text-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-faint sm:flex-row sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {SITE.name}. Free to use, supported by ads.
          </p>
          <p>QR Code is a registered trademark of DENSO WAVE INCORPORATED.</p>
        </div>
      </div>
    </footer>
  );
}
