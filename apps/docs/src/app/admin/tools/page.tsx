import type { Metadata } from "next";
import { AdminToolsView } from "@/components/features/admin/admin-tools-view";

export const metadata: Metadata = {
  title: "Tools — ToolBox Admin",
  description: "Usage of every tool on the platform",
};

export default function AdminToolsPage() {
  return <AdminToolsView />;
}
