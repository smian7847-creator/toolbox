import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { RotatePdfClient } from "./rotate-client";

export const metadata: Metadata = toolMetadata("rotate_pdf");

export default function RotatePdfPage() {
  return (
    <>
      <RotatePdfClient />
      <ToolSeo id="rotate_pdf" />
    </>
  );
}
