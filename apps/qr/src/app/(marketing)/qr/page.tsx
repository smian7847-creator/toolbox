import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { QR_TYPES } from "@/constants/qr-types";
import { QR_GUIDES } from "@/content/qr-guides";
import { PageHeader } from "@/components/marketing/page-header";
import { AdSlot } from "@/components/ads/ad-slot";

export const metadata: Metadata = {
  alternates: { canonical: "/qr" },
  title: "QR Code Types",
  description: "What each kind of QR code does, what it needs, and how to make sure it scans.",
};

export default function QrGuidesIndexPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "QR code types" }]}
        title="QR code types"
        description="What each kind of QR code does when it's scanned, with tips for getting it right."
      />
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QR_TYPES.map((qrType) => (
            <Link
              key={qrType.value}
              href={`/qr/${qrType.value}`}
              className="group flex flex-col rounded-xl border border-border p-6 transition-colors hover:border-primary/50 hover:bg-subtle"
            >
              <span className="grid size-11 place-items-center rounded-lg bg-accent text-link">
                <qrType.icon className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-foreground">{qrType.label} QR code</h2>
              <p className="mt-1 flex-1 text-soft">{QR_GUIDES[qrType.value].tagline}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-link">
                Read the guide
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <AdSlot placement="content" className="mt-14" />
      </div>
    </>
  );
}
