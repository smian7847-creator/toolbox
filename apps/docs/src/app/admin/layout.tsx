import { AdminSidebar } from "@/components/features/admin/admin-sidebar";
import { AdminGuard } from "@/components/features/admin/admin-guard";
import { ExternalLink } from "lucide-react";

export const metadata = {
  title: "ToolBox Admin — Platform Management",
  description: "Admin portal for Docs & PDF, Media Downloader, QR Forge and the hub",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminGuard>
      <div className="flex h-[calc(100dvh-29px)] flex-col overflow-hidden bg-background lg:flex-row">
        {/* Beside the content on wide screens, a scrolling row above it on small ones */}
        <AdminSidebar />

        {/* Main Administrative Content Area */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {/* Admin Header */}
          <header className="hidden h-14 shrink-0 items-center justify-between border-b border-border/70 bg-card/60 px-6 backdrop-blur-md lg:flex">
            <div className="flex items-center gap-3">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-semibold text-foreground">
                ToolBox Platform Admin
              </span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-border/80 px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <span>View live site</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </header>

          {/* Scrollable View */}
          <main className="flex-1 overflow-y-auto scroll-smooth p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl pb-16">{children}</div>
          </main>
        </div>
      </div>
    </AdminGuard>
  );
}
