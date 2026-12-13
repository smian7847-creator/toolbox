import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { PdfFormsClient } from "./forms-client";

export const metadata: Metadata = toolMetadata("pdf_forms");

export default function PdfFormsPage() {
  return (
    <>
      <PdfFormsClient />
      <ToolSeo id="pdf_forms" />
    </>
  );
}
