import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { PageNumbersClient } from "./page-numbers-client";

export const metadata: Metadata = toolMetadata("page_numbers");

export default function PageNumbersPage() {
  return (
    <>
      <PageNumbersClient />
      <ToolSeo id="page_numbers" />
    </>
  );
}
