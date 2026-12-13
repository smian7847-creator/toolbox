import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { QRCreator } from "@/components/qr/qr-creator";
import { AdSlot } from "@/components/ads/ad-slot";

export const metadata: Metadata = {
  alternates: { canonical: "/create" },
  title: "Create a QR Code",
  description:
    "Create a free QR code with your logo, colors and a frame. No sign-up, no watermark, and it doesn't expire.",
};

const TRUST = ["No sign-up", "No watermark", "QR codes don't expire"] as const;

export default function CreateQrPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 pb-16 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Create a QR code</h1>
        <p className="text-[15px] text-soft">
          Not sure which type you need?{" "}
          <Link href="/qr" className="font-medium text-link hover:underline">
            See what each one does
          </Link>
        </p>
      </div>
      <Suspense>
        <QRCreator className="mt-4" />
      </Suspense>
      <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] text-body">
        {TRUST.map((item) => (
          <li key={item} className="flex items-center gap-2">
            <CircleCheck className="size-4.5 text-brand-success" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
      <AdSlot placement="create" className="mt-12" />
    </div>
  );
}
