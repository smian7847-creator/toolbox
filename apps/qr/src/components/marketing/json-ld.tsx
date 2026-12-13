import { SITE } from "@/config/site";

/** Structured data for search engines and answer engines (schema.org JSON-LD). */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so text in the data can never close the script tag
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Root of the whole site (SITE.url ends in /qr). */
const ROOT = SITE.url.replace(/\/qr\/?$/, "");

export function faqPage(items: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbs(trail: { name: string; path?: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${ROOT}/` },
      { "@type": "ListItem", position: 2, name: SITE.name, item: SITE.url },
      ...trail.map((crumb, i) => ({
        "@type": "ListItem",
        position: i + 3,
        name: crumb.name,
        ...(crumb.path ? { item: `${SITE.url}${crumb.path}` } : {}),
      })),
    ],
  };
}

/** The generator itself, described as a free web app. */
export const GENERATOR_APP = {
  "@type": "WebApplication",
  "@id": `${SITE.url}#app`,
  name: `${SITE.name} – Free QR Code Generator`,
  url: SITE.url,
  description: SITE.description,
  applicationCategory: "DesignApplication",
  operatingSystem: "Any (works in the browser)",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "QR codes for links, Wi-Fi, contact cards, WhatsApp, email, SMS and more",
    "Add a logo, colours and a frame",
    "Download PNG or SVG",
    "No sign-up and no watermark",
    "Codes never expire",
  ],
};
