import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QRCreator } from "@/components/qr/qr-creator";
import { AdSlot } from "@/components/ads/ad-slot";
import { FaqList } from "@/components/marketing/faq-list";
import { DesignShowcase } from "@/components/marketing/design-showcase";
import { QR_TYPES } from "@/constants/qr-types";
import { FAQ_ITEMS } from "@/content/faq";
import type { Metadata } from "next";
import { SITE } from "@/config/site";
import { JsonLd, GENERATOR_APP, faqPage } from "@/components/marketing/json-ld";

const TRUST = ["No sign-up", "No watermark", "QR codes don't expire"] as const;

const STEPS = [
  {
    title: "Choose your content",
    text: "Pick what the code should do: open a link, connect to Wi-Fi, save a contact, send a WhatsApp message and more.",
  },
  {
    title: "Design your QR code",
    text: "Start from a template or set your own colors, pattern and corner style. Add your logo and a \"Scan me\" frame.",
  },
  {
    title: "Download and print",
    text: "Get a high-resolution PNG or a vector SVG for print. Test it with your phone camera before you print.",
  },
] as const;

export const metadata: Metadata = { alternates: { canonical: SITE.url } };

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      GENERATOR_APP,
      {
        "@type": "HowTo",
        name: "How to make a QR code",
        totalTime: "PT1M",
        step: STEPS.map((step, i) => ({ "@type": "HowToStep", position: i + 1, name: step.title, text: step.text })),
      },
      faqPage(FAQ_ITEMS.slice(0, 8)),
    ],
  };
  return (
    <>
      <JsonLd data={structuredData} />
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl leading-tight font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.15]">
            Free QR code generator <span className="text-link">with logo</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-soft">
            Create QR codes for links, Wi-Fi, contact cards and more. Customize colors, add your logo and a
            frame, then download in high resolution.
          </p>
        </div>

        <Suspense>
          <QRCreator className="mt-10" />
        </Suspense>

        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] text-body">
          {TRUST.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CircleCheck className="size-4.5 text-brand-success" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot placement="home-top" className="mt-12" />
      </div>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="rounded-xl border border-border px-6 py-12 sm:px-12">
          <h2 className="text-center text-3xl font-bold tracking-tight text-foreground">
            How to create a QR code
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="grid size-10 place-items-center rounded-full bg-accent text-base font-bold text-link">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-soft">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="rounded-xl border border-border px-6 py-12 sm:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Make it match your brand</h2>
            <p className="mt-3 text-lg text-soft">
              Logos, colors, rounded patterns and frames, all free. Every design is checked for contrast so it
              still scans.
            </p>
          </div>
          <DesignShowcase />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight text-foreground">A QR code for everything</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-lg text-soft">
          Choose the type that matches what you want people to do when they scan.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QR_TYPES.map((qrType) => (
            <Link
              key={qrType.value}
              href={`/create?type=${qrType.value}`}
              className="group flex items-start gap-4 rounded-xl border border-border p-5 transition-colors hover:border-primary/50 hover:bg-subtle"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-link">
                <qrType.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-foreground">{qrType.label} QR code</span>
                <span className="mt-0.5 block text-sm text-soft">{qrType.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot placement="home-middle" className="mt-16" />
      </div>

      <section className="mx-auto max-w-3xl px-4 pt-16 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight text-foreground">
          Frequently asked questions
        </h2>
        <div className="mt-8">
          <FaqList items={FAQ_ITEMS.slice(0, 8)} />
        </div>
        <p className="mt-6 text-center">
          <Link href="/faq" className="font-medium text-link hover:underline">
            See all questions
          </Link>
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Ready to make your QR code?</h2>
        <p className="mt-3 text-lg text-soft">It&apos;s free, and it only takes a minute.</p>
        <Button size="lg" className="mt-7" render={<Link href="/create" />}>
          Create QR code
          <ArrowRight aria-hidden="true" />
        </Button>
      </section>
    </>
  );
}
