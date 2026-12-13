import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { PdfToPdfaClient } from "./pdfa-client";

export const metadata: Metadata = toolMetadata("pdf_to_pdfa");

export default function PdfToPdfaPage() {
  return (
    <>
      <PdfToPdfaClient />
      <ToolSeo id="pdf_to_pdfa" />
    </>
  );
}
