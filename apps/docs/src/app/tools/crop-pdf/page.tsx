import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { CropPdfClient } from "./crop-client";

export const metadata: Metadata = toolMetadata("crop_pdf");

export default function CropPdfPage() {
  return (
    <>
      <CropPdfClient />
      <ToolSeo id="crop_pdf" />
    </>
  );
}
