import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/common/theme-provider";
import { QueryProvider } from "@/components/common/query-provider";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";
import { PageViewTracker } from "@/lib/platform-events";
import { DOCS_URL, OG_IMAGE } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: {
    default: "uLovepdf — Free Online Document Processing",
    template: "%s | uLovepdf",
  },
  description:
    "Free, fast, and secure document processing. Merge, split, compress, convert PDFs and more — no account required.",
  keywords: [
    "PDF tools",
    "merge PDF",
    "split PDF",
    "compress PDF",
    "PDF to Word",
    "OCR",
    "free PDF editor",
  ],
  authors: [{ name: "uLovepdf" }],
  creator: "uLovepdf",
  // Full public address of /docs; relative canonical and share links resolve against it.
  metadataBase: new URL(DOCS_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "uLovepdf",
    title: "uLovepdf — Free Online Document Processing",
    description:
      "Free, fast, and secure document processing. Merge, split, compress, convert PDFs and more.",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "uLovepdf — Free Online Document Processing",
    description:
      "Free, fast, and secure document processing. Merge, split, compress, convert PDFs and more.",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans antialiased">
        <QueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <div className="border-b border-zinc-800 bg-zinc-950 px-4 py-1.5 text-xs text-zinc-400">
              <div className="mx-auto flex max-w-7xl items-center justify-between">
                <a href="/" className="font-semibold text-zinc-100 hover:text-white">
                  ToolBox
                </a>
                <div className="flex items-center gap-4">
                  <a href="/docs" className="font-medium text-white">Docs &amp; PDF</a>
                  <a href="/media" className="hover:text-zinc-100">Media Downloader</a>
                  <a href="/qr" className="hover:text-zinc-100">QR Forge</a>
                </div>
              </div>
            </div>
            {children}
            <PageViewTracker project="docs" />
            <Toaster />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
