import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * The only robots.txt crawlers read is the one at the root of the domain, so it
 * covers every product. AI search crawlers are welcome too, so the tools can be
 * cited in their answers.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          // APIs and server routes
          "/api/",
          "/docs/api/",
          "/media/api/",
          // Accounts, admin and personal pages
          "/admin",
          "/docs/admin",
          "/docs/dashboard",
          "/docs/history",
          "/docs/settings",
          "/docs/profile",
          "/docs/auth/",
          "/media/dashboard",
          "/media/history",
          "/media/settings",
          "/media/login",
          "/media/register",
          // Pages that only make sense for one download
          "/media/download/",
          "/media/preview",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
