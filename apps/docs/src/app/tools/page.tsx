import type { Metadata } from "next";
import { ToolsGrid } from "@/components/features/landing/tools-grid";

export const metadata: Metadata = { alternates: { canonical: "/tools" },
  title: "All Free PDF Tools – Convert, Edit, Sign & Protect PDF",
  description:
    "Browse all 12 free document processing tools — merge, split, compress, convert, and protect your PDFs.",
};

export default function ToolsPage() {
  return (
    <>
      <h1 className="sr-only">All free PDF tools</h1>
      <ToolsGrid />
    </>
  );
}
