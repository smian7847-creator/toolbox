import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { WatermarkPdfClient } from "./watermark-client";

export const metadata: Metadata = toolMetadata("watermark_pdf");

export default function WatermarkPdfPage() {
  return (
    <>
      <WatermarkPdfClient />
      <ToolSeo id="watermark_pdf" />
    </>
  );
}
