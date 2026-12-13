import { AdminAnalyticsView } from "@/components/features/admin/admin-analytics-view";

export const metadata = {
  title: "Traffic and analytics — ToolBox Admin",
  description: "Visitors and usage for every ToolBox project",
};

export default function AdminPage() {
  return <AdminAnalyticsView />;
}
