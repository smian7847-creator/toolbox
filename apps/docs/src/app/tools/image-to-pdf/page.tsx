import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { ToolLayout } from "@/components/layouts/tool-layout";
import { TOOL_BY_ID } from "@/config/tools";

export const metadata: Metadata = toolMetadata("image_to_pdf");

export default function ImageToPdfPage() {
  return (
    <>
      <ToolLayout tool={TOOL_BY_ID["image_to_pdf"]} multiFile actionLabel="Convert to PDF" />
      <ToolSeo id="image_to_pdf" />
    </>
  );
}
