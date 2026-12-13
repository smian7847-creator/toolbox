import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { CompressPdfClient } from "./compress-client";

export const metadata: Metadata = toolMetadata("compress_pdf");

export default function CompressPdfPage() {
  return (
    <>
      <CompressPdfClient />
      <ToolSeo id="compress_pdf" />
    </>
  );
}
