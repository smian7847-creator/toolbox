import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { ExcelToPdfClient } from "./excel-client";

export const metadata: Metadata = toolMetadata("excel_to_pdf");

export default function ExcelToPdfPage() {
  return (
    <>
      <ExcelToPdfClient />
      <ToolSeo id="excel_to_pdf" />
    </>
  );
}
