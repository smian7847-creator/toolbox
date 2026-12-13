import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { UnlockPdfClient } from "./unlock-client";

export const metadata: Metadata = toolMetadata("unlock_pdf");

export default function UnlockPdfPage() {
  return (
    <>
      <UnlockPdfClient />
      <ToolSeo id="unlock_pdf" />
    </>
  );
}
