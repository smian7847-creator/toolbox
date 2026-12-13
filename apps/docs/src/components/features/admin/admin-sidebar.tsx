"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Megaphone,
  ArrowLeft,
  ShieldCheck,
  LogOut,
  ExternalLink,
  LayoutDashboard,
  Users,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useAuthStore } from "@/store/auth-store";
import { authApi } from "@/lib/api/auth";

const NAV_GROUPS = [
  {
    label: "All projects",
    items: [
      {
        title: "Platform Activity",
        href: "/admin/activity",
        icon: Activity,
        exact: false,
        badge: null,
      },
      {
        title: "Traffic & Analytics",
        href: "/admin",
        icon: BarChart3,
        exact: true,
        badge: null,
      },
      {
        title: "Operations",
        href: "/admin/operations",
        icon: LayoutDashboard,
        exact: false,
        badge: null,
      },
      {
        title: "Users",
        href: "/admin/users",
        icon: Users,
        exact: false,
        badge: null,
      },
      {
        title: "Tools",
        href: "/admin/tools",
        icon: Wrench,
        exact: false,
        badge: null,
      },
      {
        title: "Ad Slots",
        href: "/admin/ads",
        icon: Megaphone,
        exact: false,
        badge: null,
      },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleSignOut = () => {
    authApi.logout();
    logout();
    router.push("/");
    router.refresh();
  };

  return (
    <aside className="flex w-full shrink-0 items-center gap-1 overflow-x-auto border-b border-border/70 bg-card/60 p-2 backdrop-blur-md lg:w-64 lg:flex-col lg:items-stretch lg:justify-between lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-4">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="hidden items-center gap-2.5 px-2 py-1 lg:flex">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-foreground">ToolBox Admin</div>
            <div className="text-[11px] text-muted-foreground">Docs · Media · QR · Hub</div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex gap-1 lg:block lg:space-y-1">
              <div className="hidden px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 lg:block">
                {group.label}
              </div>
              {group.items.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-semibold transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </div>
                    {item.badge && (
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 text-[10px] font-mono",
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Footer Area: Admin profile + Return button */}
      <div className="space-y-3 border-border/60 lg:border-t lg:pt-4">
        {/* Admin profile card */}
        <div className="hidden rounded-xl border border-border/60 bg-muted/40 p-2.5 lg:block">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                AD
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-foreground">
                  {user?.full_name || "Admin"}
                </div>
                <div className="truncate text-[10px] text-muted-foreground">
                  {user?.email}
                </div>
              </div>
            </div>
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[9px] font-bold text-primary uppercase">
              Admin
            </span>
          </div>
        </div>

        {/* Links */}
        <div className="flex gap-1 lg:flex-col">
          <Link
            href="/"
            className="hidden items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:flex"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Main Website</span>
          </Link>

          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
