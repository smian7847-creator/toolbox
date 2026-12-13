import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { PageViewTracker } from "@/components/platform-events";
import { ThemeScript } from "@/components/theme";
import { JsonLd } from "@/components/json-ld";
import { PRODUCTS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Free PDF Tools, Video Downloader and QR Code Generator | ToolBox",
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/",
    title: "ToolBox: free PDF tools, video downloader and QR code generator",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolBox: free PDF tools, video downloader and QR code generator",
    description: SITE_DESCRIPTION,
  },
  // Google Search Console ownership check for https://toolbox-7wpp.onrender.com/.
  // Public by design; keep it so the property stays verified.
  verification: { google: "gdpPpgheE45BfQiCgi5a7urQHg1ozJJLDVSIz4npxKU" },
};

/** Who runs the site and what it offers, for search and answer engines. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/opengraph-image`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "ItemList",
      name: "ToolBox products",
      itemListElement: PRODUCTS.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        description: p.description,
        url: `${SITE_URL}${p.path}`,
      })),
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased selection:bg-media selection:text-coal">
        {children}
        <PageViewTracker project="hub" />
        <JsonLd data={STRUCTURED_DATA} />
      </body>
    </html>
  );
}
