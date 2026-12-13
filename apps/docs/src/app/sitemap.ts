import type { MetadataRoute } from "next";
import { TOOLS } from "@/config/tools";
import { DOCS_URL } from "@/lib/seo/site";

export const dynamic = "force-static";

/** Tools listed in config that have no page yet; kept out of the sitemap. */
const NO_PAGE_YET = new Set(["pdf_to_powerpoint"]);

/** Served at /docs/sitemap.xml and listed in the root sitemap index. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${DOCS_URL}`, changeFrequency: "weekly", priority: 1 },
    { url: `${DOCS_URL}/tools`, changeFrequency: "weekly", priority: 0.9 },
    ...TOOLS.filter((t) => !NO_PAGE_YET.has(t.id)).map((t) => ({
      url: `${DOCS_URL}${t.route}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${DOCS_URL}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${DOCS_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${DOCS_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
