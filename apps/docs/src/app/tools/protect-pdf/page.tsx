import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { ProtectPdfClient } from "./protect-client";

export const metadata: Metadata = toolMetadata("password_protect");

export default function ProtectPdfPage() {
  return (
    <>
      <ProtectPdfClient />
      <ToolSeo id="password_protect" />
    </>
  );
}
