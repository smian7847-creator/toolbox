import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { ToolLayout } from "@/components/layouts/tool-layout";
import { TOOL_BY_ID } from "@/config/tools";

export const metadata: Metadata = toolMetadata("word_to_pdf");

export default function WordToPdfPage() {
  return (
    <>
      <ToolLayout tool={TOOL_BY_ID["word_to_pdf"]} actionLabel="Convert to PDF" />
      <ToolSeo id="word_to_pdf" />
    </>
  );
}
