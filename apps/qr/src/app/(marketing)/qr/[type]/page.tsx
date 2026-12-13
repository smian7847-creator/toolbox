import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/marketing/page-header";
import { FaqList } from "@/components/marketing/faq-list";
import { AdSlot } from "@/components/ads/ad-slot";
import { QR_TYPES } from "@/constants/qr-types";
import { QR_GUIDES } from "@/content/qr-guides";
import type { QRType } from "@/types/qr";
import { SITE } from "@/config/site";
import { JsonLd, breadcrumbs, faqPage } from "@/components/marketing/json-ld";

export const dynamicParams = false;

export function generateStaticParams() {
  return QR_TYPES.map((qrType) => ({ type: qrType.value }));
}

interface PageProps {
  params: Promise<{ type: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { type } = await params;
  const qrType = QR_TYPES.find((t) => t.value === type);
  const guide = QR_GUIDES[type as QRType];
  if (!qrType || !guide) {
    return {};
  }
  const title = `Free ${qrType.label} QR Code Generator`;
  return {
    title,
    description: guide.whatItIs,
    alternates: { canonical: `/qr/${qrType.value}` },
    openGraph: { url: `/qr/${qrType.value}`, title, description: guide.whatItIs, images: "/opengraph-image" },
  };
}

export default async function QrGuidePage({ params }: PageProps) {
  const { type } = await params;
  const qrType = QR_TYPES.find((t) => t.value === type);
  const guide = QR_GUIDES[type as QRType];

  if (!qrType || !guide) {
    notFound();
  }

  const createHref = `/create?type=${qrType.value}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        name: `How to make a ${qrType.label} QR code`,
        description: guide.whatItIs,
        totalTime: "PT1M",
        step: guide.steps.map((text, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          text,
          url: `${SITE.url}/qr/${qrType.value}`,
        })),
      },
      faqPage(guide.troubleshooting),
      breadcrumbs([{ name: "QR types", path: "/qr" }, { name: qrType.label, path: `/qr/${qrType.value}` }]),
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <PageHeader
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/qr", label: "QR types" },
          { label: qrType.label },
        ]}
        title={`${qrType.label} QR code generator`}
        description={guide.tagline}
      >
        <Button size="lg" className="mt-5" render={<Link href={createHref} />}>
          Make a {qrType.label} QR code
        </Button>
      </PageHeader>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="prose-plain max-w-2xl">
          <p>{guide.whatItIs}</p>

          <h2>What you&apos;ll need</h2>
          <ul>
            {guide.fields.map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>

          <h2>How to make one</h2>
          <ol>
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <h2>Tips</h2>
          <ul>
            {guide.bestPractices.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>

          <h2>If it doesn&apos;t work</h2>
          <FaqList items={guide.troubleshooting} />

          <p>
            <Link href={createHref}>Open the generator with {qrType.label} selected</Link>, or read
            the <Link href="/faq">FAQ</Link>.
          </p>
        </article>

        <aside>
          <div className="space-y-8 lg:sticky lg:top-6">
            <div className="rounded-xl border border-border bg-subtle p-6">
              <p className="text-lg font-semibold text-foreground">Make your {qrType.label} QR code</p>
              <p className="mt-1 text-sm text-soft">Free, no sign-up, and it never expires.</p>
              <Button className="mt-4 w-full" size="lg" render={<Link href={createHref} />}>
                Create QR code
              </Button>
            </div>
            <AdSlot placement="guide" shape="rectangle" />
          </div>
        </aside>
      </div>
    </>
  );
}
