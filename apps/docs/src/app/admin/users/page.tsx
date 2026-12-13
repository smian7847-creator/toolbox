import type { Metadata } from "next";
import { AdminUsersView } from "@/components/features/admin/admin-users-view";

export const metadata: Metadata = {
  title: "Users — ToolBox Admin",
  description: "Accounts and visitors of every ToolBox project",
};

export default function AdminUsersPage() {
  return <AdminUsersView />;
}
