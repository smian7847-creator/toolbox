import { PRODUCTS, SITE_URL } from "@/lib/site";

/** Sitemap index: the home page plus the sitemap each product publishes. */
export function GET() {
  const sitemaps = [`${SITE_URL}/home-sitemap.xml`, ...PRODUCTS.map((p) => `${SITE_URL}${p.path}/sitemap.xml`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps.map((loc) => `  <sitemap><loc>${loc}</loc></sitemap>`).join("\n")}
</sitemapindex>
`;
  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
