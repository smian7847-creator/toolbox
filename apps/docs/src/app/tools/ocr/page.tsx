import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { OcrClient } from "./ocr-client";

export const metadata: Metadata = toolMetadata("ocr_extraction");

export default function OcrPage() {
  return (
    <>
      <OcrClient />
      <ToolSeo id="ocr_extraction" />
    </>
  );
}
