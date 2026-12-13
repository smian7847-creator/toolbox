import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/navbar";
import { Footer } from "@/components/layouts/footer";
import { HeroSection } from "@/components/features/landing/hero-section";
import { ToolsGrid } from "@/components/features/landing/tools-grid";
import { StatsSection } from "@/components/features/landing/stats-section";
import { HowItWorks } from "@/components/features/landing/how-it-works";
import { FormatsSection } from "@/components/features/landing/formats-section";
import { FAQSection } from "@/components/features/landing/faq-section";
import { CTASection } from "@/components/features/landing/cta-section";
import { AdBannerSlot } from "@/components/features/ads/ad-banner-slot";
import { JsonLd } from "@/components/seo/json-ld";
import { TOOLS } from "@/config/tools";
import { BRAND, DOCS_URL, SITE_URL } from "@/lib/seo/site";

/** What this site is and which tools it has, for search and answer engines. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${DOCS_URL}#website`,
      name: BRAND,
      url: DOCS_URL,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
    {
      "@type": "ItemList",
      name: "Free PDF tools",
      itemListElement: TOOLS.filter((t) => t.id !== "pdf_to_powerpoint").map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: t.name,
        url: `${DOCS_URL}${t.route}`,
      })),
    },
  ],
};

export const metadata: Metadata = {
  title: { absolute: "Free PDF Tools Online – Merge, Compress, Convert & Edit PDF | uLovepdf" },
  alternates: { canonical: DOCS_URL },
  description:
    "Merge, split, compress, convert PDFs and more. 12 free tools. No watermarks. No account required. Open source.",
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={STRUCTURED_DATA} />
      <Navbar />
      <main>
        <HeroSection />

        {/* Slot #5: Post-Hero Marketing Banner */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdBannerSlot slotNumber={5} className="my-6" />
        </div>

        <StatsSection />
        <ToolsGrid />

        {/* Slot #6: Mid-Page Marketing Banner */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdBannerSlot slotNumber={6} className="my-8" />
        </div>

        <HowItWorks />
        <FormatsSection />
        <FAQSection />

        {/* Slot #7: Pre-Footer Marketing Banner */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AdBannerSlot slotNumber={7} className="my-8" />
        </div>

        <CTASection />
      </main>
      <Footer />
    </>
  );
}
