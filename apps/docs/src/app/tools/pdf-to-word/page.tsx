import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { ToolLayout } from "@/components/layouts/tool-layout";
import { TOOL_BY_ID } from "@/config/tools";

export const metadata: Metadata = toolMetadata("pdf_to_word");

export default function PdfToWordPage() {
  return (
    <>
      <ToolLayout tool={TOOL_BY_ID["pdf_to_word"]} actionLabel="Convert to Word" />
      <ToolSeo id="pdf_to_word" />
    </>
  );
}
