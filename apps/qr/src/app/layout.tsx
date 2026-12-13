import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { SITE } from "@/config/site";
import { ADSENSE_CLIENT_ID } from "@/config/ads";
import "./globals.css";
import { PageViewTracker } from "@/lib/platform-events";

const title = `Free QR Code Generator | ${SITE.name}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: title,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  icons: { icon: "/favicon.ico" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: SITE.description,
  },
  // AdSense site verification. Harmless before approval; required for it.
  ...(ADSENSE_CLIENT_ID ? { other: { "google-adsense-account": ADSENSE_CLIENT_ID } } : {}),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1117" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <div className="border-b border-zinc-800 bg-zinc-950 px-4 py-1.5 text-xs text-zinc-400">
            <div className="mx-auto flex max-w-7xl items-center justify-between">
              <a href="/" className="font-semibold text-zinc-100 hover:text-white">
                ToolBox
              </a>
              <div className="flex items-center gap-4">
                <a href="/docs" className="hover:text-zinc-100">Docs &amp; PDF</a>
                <a href="/media" className="hover:text-zinc-100">Media Downloader</a>
                <a href="/qr" className="font-medium text-white">QR Forge</a>
              </div>
            </div>
          </div>
          {children}
          <PageViewTracker project="qr" />
          <Toaster />
        </ThemeProvider>
        {ADSENSE_CLIENT_ID && (
          <Script
            id="adsbygoogle-init"
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
          />
        )}
      </body>
    </html>
  );
}
