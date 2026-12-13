/**
 * Public address of the whole site, without a trailing slash. Set at build time
 * from PUBLIC_URL in docker-compose; search engines need full addresses.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost").replace(/\/+$/, "");

export const SITE_NAME = "ToolBox";

export const SITE_DESCRIPTION =
  "Free online tools in one place: convert, edit and sign PDF files, save video and audio from a link, and make QR codes. No account required.";

/** The three products, each with its own sitemap under its path. */
export const PRODUCTS = [
  {
    name: "Docs & PDF",
    path: "/docs",
    description: "28 free PDF tools: merge, split, compress, convert to and from Word, Excel and images, edit, sign, protect and OCR.",
  },
  {
    name: "Media Downloader",
    path: "/media",
    description: "Save a video as MP4 or extract the audio as MP3 from a public link, including whole albums and playlists.",
  },
  {
    name: "QR Forge",
    path: "/qr",
    description: "Free QR code generator for links, Wi-Fi, contacts, WhatsApp and more, with logo, colours and frames. Codes never expire.",
  },
] as const;
