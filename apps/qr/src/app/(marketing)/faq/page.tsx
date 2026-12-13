import type { Metadata } from "next";
import { FaqBrowser } from "@/components/marketing/faq-browser";
import { PageHeader } from "@/components/marketing/page-header";
import { AdSlot } from "@/components/ads/ad-slot";
import { FAQ_ITEMS } from "@/content/faq";
import { JsonLd, breadcrumbs, faqPage } from "@/components/marketing/json-ld";

export const metadata: Metadata = {
  alternates: { canonical: "/faq" },
  title: "FAQ",
  description: "Answers about free QR codes, printing, scanning and privacy.",
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [faqPage(FAQ_ITEMS), breadcrumbs([{ name: "FAQ", path: "/faq" }])] }} />
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "FAQ" }]}
        title="Frequently asked questions"
        description="Everything about making, printing and scanning your QR codes."
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="max-w-3xl">
          <FaqBrowser />
        </div>
        <AdSlot placement="content" className="mt-14" />
      </div>
    </>
  );
}
