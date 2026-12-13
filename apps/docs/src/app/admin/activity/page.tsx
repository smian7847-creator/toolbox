import type { Metadata } from "next";
import { AdminActivityView } from "@/components/features/admin/admin-activity-view";

export const metadata: Metadata = {
  title: "Platform Activity — ToolBox Admin",
  description: "Activity across Docs & PDF, Media Downloader, QR Forge and the hub",
};

export default function AdminActivityPage() {
  return <AdminActivityView />;
}
