import type { Metadata } from "next";
import { toolMetadata } from "@/lib/seo/tool-metadata";
import { ToolSeo } from "@/components/seo/tool-seo";
import { SignPdfClient } from "./sign-client";

export const metadata: Metadata = toolMetadata("sign_pdf");

export default function SignPdfPage() {
  return (
    <>
      <SignPdfClient />
      <ToolSeo id="sign_pdf" />
    </>
  );
}
