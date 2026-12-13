import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { HtmlToPdfClient } from "./html-to-pdf-client";

export const metadata: Metadata = toolMetadata("html_to_pdf");

export default function HtmlToPdfPage() {
  return (
    <>
      <HtmlToPdfClient />
      <ToolSeo id="html_to_pdf" />
    </>
  );
}
