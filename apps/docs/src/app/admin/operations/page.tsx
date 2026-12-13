import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminOperationsView } from "@/components/features/admin/admin-operations-view";

export const metadata: Metadata = {
  title: "Operations — ToolBox Admin",
  description: "PDF jobs, media downloads and QR codes",
};

export default function AdminOperationsPage() {
  // The view reads ?project= and ?tool= from the address
  return (
    <Suspense>
      <AdminOperationsView />
    </Suspense>
  );
}
