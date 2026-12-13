import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { DeletePagesClient } from "./delete-client";

export const metadata: Metadata = toolMetadata("delete_pages");

export default function DeletePagesPage() {
  return (
    <>
      <DeletePagesClient />
      <ToolSeo id="delete_pages" />
    </>
  );
}
