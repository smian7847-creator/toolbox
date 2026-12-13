import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PRIMARY_NAV } from "@/config/site";
import { SiteLogo } from "./site-logo";
import { MobileNav } from "./mobile-nav";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

export function MarketingHeader() {
  return (
    <header className="border-b border-border/60 bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <div className="flex items-center gap-10">
          <SiteLogo />
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
            {PRIMARY_NAV.map((item) => (
              <NavLink key={item.href} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button className="hidden h-10 px-4 sm:inline-flex" render={<Link href="/create" />}>
            Create QR code
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
