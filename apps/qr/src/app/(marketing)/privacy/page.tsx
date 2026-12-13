import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy",
  description: `How ${SITE.name} handles your data, and why your QR code content never leaves your device.`,
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="October 20, 2026">
      <p>
        {SITE.name} is a free QR code generator. This page explains what information is and
        isn&apos;t collected when you use it.
      </p>

      <h2>Your QR code content stays on your device</h2>
      <p>
        QR codes are generated entirely in your web browser. The content you enter (links,
        text, Wi-Fi passwords, contact details) and any logo you upload are{" "}
        <strong>never sent to or stored on our servers</strong>. There are no user accounts, and
        we don&apos;t see or log scans of the codes you create.
      </p>

      <h2>Advertising</h2>
      <p>
        {SITE.name} is funded by advertising served by Google AdSense. Third-party vendors,
        including Google, use cookies to serve ads based on your prior visits to this and other
        websites. Google&apos;s use of advertising cookies enables it and its partners to serve
        ads to you based on your visits to this site and/or other sites on the internet.
      </p>
      <ul>
        <li>
          You can opt out of personalized advertising in{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
            Google Ads Settings
          </a>
          .
        </li>
        <li>
          Learn{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
            how Google uses information from sites that use its services
          </a>
          .
        </li>
        <li>
          You can also opt out of some third-party vendors&apos; use of cookies for personalized
          advertising at{" "}
          <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
            aboutads.info
          </a>
          .
        </li>
      </ul>
      <p>
        Visitors from the European Economic Area, the UK, and Switzerland are asked for consent
        before personalized ads are shown.
      </p>

      <h2>Local preferences</h2>
      <p>
        Your browser stores your light/dark theme choice locally. It isn&apos;t sent anywhere.
      </p>

      <h2>Hosting logs</h2>
      <p>
        Like any website, our hosting provider may keep standard, short-lived server logs (such as
        IP address and requested page) for security and reliability.
      </p>

      <h2>Children</h2>
      <p>{SITE.name} isn&apos;t directed at children under 13 and doesn&apos;t knowingly collect their data.</p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Email{" "}
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
      </p>
    </LegalPage>
  );
}
