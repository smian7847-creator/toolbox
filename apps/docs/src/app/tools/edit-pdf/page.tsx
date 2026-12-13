import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { EditPdfClient } from "./edit-client";

export const metadata: Metadata = toolMetadata("edit_pdf");

export default function EditPdfPage() {
  return (
    <>
      <EditPdfClient />
      <ToolSeo id="edit_pdf" />
    </>
  );
}
