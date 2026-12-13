import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { OrganizePdfClient } from "./organize-client";

export const metadata: Metadata = toolMetadata("organize_pdf");

export default function OrganizePdfPage() {
  return (
    <>
      <OrganizePdfClient />
      <ToolSeo id="organize_pdf" />
    </>
  );
}
