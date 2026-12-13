import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { PowerPointToPdfClient } from "./powerpoint-client";

export const metadata: Metadata = toolMetadata("powerpoint_to_pdf");

export default function PowerPointToPdfPage() {
  return (
    <>
      <PowerPointToPdfClient />
      <ToolSeo id="powerpoint_to_pdf" />
    </>
  );
}
