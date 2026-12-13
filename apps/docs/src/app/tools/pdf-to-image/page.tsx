import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { PdfToImageClient } from "./pdf-to-image-client";

export const metadata: Metadata = toolMetadata("pdf_to_image");

export default function PdfToImagePage() {
  return (
    <>
      <PdfToImageClient />
      <ToolSeo id="pdf_to_image" />
    </>
  );
}
