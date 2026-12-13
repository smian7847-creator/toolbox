import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { SplitPdfClient } from "./split-client";

export const metadata: Metadata = toolMetadata("split_pdf");

export default function SplitPdfPage() {
  return (
    <>
      <SplitPdfClient />
      <ToolSeo id="split_pdf" />
    </>
  );
}
