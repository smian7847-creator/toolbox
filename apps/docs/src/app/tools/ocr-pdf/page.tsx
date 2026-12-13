import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { OcrPdfClient } from "./ocr-client";

export const metadata: Metadata = toolMetadata("ocr_pdf");

export default function OcrPdfPage() {
  return (
    <>
      <OcrPdfClient />
      <ToolSeo id="ocr_pdf" />
    </>
  );
}
