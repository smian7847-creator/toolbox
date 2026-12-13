/**
 * Public addresses, set at build time from PUBLIC_URL in docker-compose.
 * Search engines need full addresses for canonical links and sitemaps.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost").replace(/\/+$/, "");

/** This app is served under /docs. */
export const DOCS_URL = `${SITE_URL}/docs`;

export const BRAND = "uLovepdf";

/** Share picture for every docs page (app/og.png/route.tsx). */
export const OG_IMAGE = {
  url: `${DOCS_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: "uLovepdf: free online PDF tools",
};
