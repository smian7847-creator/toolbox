import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { RepairPdfClient } from "./repair-client";

export const metadata: Metadata = toolMetadata("repair_pdf");

export default function RepairPdfPage() {
  return (
    <>
      <RepairPdfClient />
      <ToolSeo id="repair_pdf" />
    </>
  );
}
