import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms of Use",
  description: `The terms for using ${SITE.name}'s free QR code generator.`,
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="October 20, 2026">
      <p>By using {SITE.name}, you agree to these terms.</p>

      <h2>Free to use</h2>
      <p>
        You may create unlimited QR codes for personal or commercial purposes at no cost. The
        QR codes you generate are yours; no attribution is required.
      </p>

      <h2>Your responsibility</h2>
      <p>
        You are responsible for the content you encode. Don&apos;t use {SITE.name} to create
        codes that link to illegal, deceptive, or malicious content, such as phishing pages or
        malware.
      </p>

      <h2>Test before you print</h2>
      <p>
        Always scan-test a code at its final printed size before large print runs. The service
        is provided &ldquo;as is&rdquo;, without warranties of any kind, and we aren&apos;t liable
        for losses arising from codes that fail to scan or from the destinations they point to.
      </p>

      <h2>Changes</h2>
      <p>
        We may update these terms from time to time. Continued use after a change means you
        accept the updated terms.
      </p>

      <h2>Contact</h2>
      <p>
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
      </p>
    </LegalPage>
  );
}
