import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";
import { QR_TYPES } from "@/constants/qr-types";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;

  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/create`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/qr`, changeFrequency: "monthly", priority: 0.7 },
    ...QR_TYPES.map((qrType) => ({
      url: `${base}/qr/${qrType.value}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
