import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { ToolLayout } from "@/components/layouts/tool-layout";
import { TOOL_BY_ID } from "@/config/tools";

export const metadata: Metadata = toolMetadata("merge_pdf");

export default function MergePdfPage() {
  return (
    <>
      <ToolLayout tool={TOOL_BY_ID["merge_pdf"]} multiFile actionLabel="Merge PDFs" />
      <ToolSeo id="merge_pdf" />
    </>
  );
}
