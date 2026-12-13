import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { RedactPdfClient } from "./redact-client";

export const metadata: Metadata = toolMetadata("redact_pdf");

export default function RedactPdfPage() {
  return (
    <>
      <RedactPdfClient />
      <ToolSeo id="redact_pdf" />
    </>
  );
}
