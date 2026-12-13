import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { PdfToExcelClient } from "./pdf-to-excel-client";

export const metadata: Metadata = toolMetadata("pdf_to_excel");

export default function PdfToExcelPage() {
  return (
    <>
      <PdfToExcelClient />
      <ToolSeo id="pdf_to_excel" />
    </>
  );
}
