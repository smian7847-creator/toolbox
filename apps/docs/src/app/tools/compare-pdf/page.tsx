import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { ComparePdfClient } from "./compare-client";

export const metadata: Metadata = toolMetadata("compare_pdf");

export default function ComparePdfPage() {
  return (
    <>
      <ComparePdfClient />
      <ToolSeo id="compare_pdf" />
    </>
  );
}
