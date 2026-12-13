"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PRIMARY_NAV } from "@/config/site";
import { SiteLogo } from "./site-logo";
import { NavLink } from "./nav-link";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden" />}
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle>
            <SiteLogo />
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col px-4" aria-label="Mobile">
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              className="border-b border-border/60 py-3.5 text-base"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <Button size="lg" className="mt-5" render={<Link href="/create" onClick={() => setOpen(false)} />}>
            Create QR code
          </Button>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
