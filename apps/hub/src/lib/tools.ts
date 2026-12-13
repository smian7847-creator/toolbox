export type ProductId = "docs" | "media" | "qr";

export interface Tool {
  name: string;
  href: string;
  product: ProductId;
  /** Extra words people search for that are not in the name */
  keywords?: string;
}

export interface ToolGroup {
  title: string;
  tools: Tool[];
}

const doc = (name: string, slug: string, keywords?: string): Tool => ({
  name,
  href: `/docs/tools/${slug}`,
  product: "docs",
  keywords,
});

export const DOC_GROUPS: ToolGroup[] = [
  {
    title: "Organise",
    tools: [
      doc("Merge PDF", "merge-pdf", "combine join"),
      doc("Split PDF", "split-pdf", "separate extract"),
      doc("Organise pages", "organize-pdf", "organize reorder sort"),
      doc("Delete pages", "delete-pages", "remove"),
      doc("Rotate PDF", "rotate-pdf", "turn"),
      doc("Crop PDF", "crop-pdf", "trim margins"),
      doc("Compress PDF", "compress-pdf", "reduce size smaller"),
    ],
  },
  {
    title: "Convert",
    tools: [
      doc("PDF to Word", "pdf-to-word", "docx"),
      doc("Word to PDF", "word-to-pdf", "docx"),
      doc("PDF to Excel", "pdf-to-excel", "xlsx spreadsheet table"),
      doc("Excel to PDF", "excel-to-pdf", "xlsx spreadsheet"),
      doc("PowerPoint to PDF", "powerpoint-to-pdf", "pptx slides"),
      doc("PDF to image", "pdf-to-image", "jpg png picture"),
      doc("Image to PDF", "image-to-pdf", "jpg png photo picture"),
      doc("HTML to PDF", "html-to-pdf", "web page"),
      doc("PDF to PDF/A", "pdf-to-pdfa", "archive"),
    ],
  },
  {
    title: "Edit",
    tools: [
      doc("Edit PDF", "edit-pdf", "text annotate"),
      doc("Sign PDF", "sign-pdf", "signature"),
      doc("Fill PDF forms", "pdf-forms", "form"),
      doc("Add watermark", "watermark-pdf", "stamp"),
      doc("Page numbers", "page-numbers", "numbering"),
      doc("OCR a PDF", "ocr-pdf", "scan searchable"),
      doc("Extract text", "ocr", "ocr image scan read"),
    ],
  },
  {
    title: "Protect and check",
    tools: [
      doc("Protect PDF", "protect-pdf", "password encrypt lock"),
      doc("Unlock PDF", "unlock-pdf", "password remove"),
      doc("Redact PDF", "redact-pdf", "black out hide"),
      doc("Repair PDF", "repair-pdf", "fix broken corrupt"),
      doc("Compare PDFs", "compare-pdf", "difference"),
    ],
  },
];

export const MEDIA_TOOLS: Tool[] = [
  { name: "Download a video", href: "/media", product: "media", keywords: "youtube mp4 vimeo save" },
  { name: "Extract audio", href: "/media/audio", product: "media", keywords: "mp3 m4a music sound" },
  { name: "Save an album or playlist", href: "/media/album", product: "media", keywords: "zip" },
];

export const QR_TOOLS: Tool[] = [
  { name: "QR code for a link", href: "/qr/create", product: "qr", keywords: "url website generate create" },
  { name: "QR code for Wi-Fi", href: "/qr/qr/wifi", product: "qr", keywords: "wifi network password" },
  { name: "QR code for a contact", href: "/qr/qr/vcard", product: "qr", keywords: "vcard business card" },
  { name: "QR code for WhatsApp", href: "/qr/qr/whatsapp", product: "qr", keywords: "chat message" },
];

export const ALL_TOOLS: Tool[] = [
  ...DOC_GROUPS.flatMap((g) => g.tools),
  ...MEDIA_TOOLS,
  ...QR_TOOLS,
];

export const PRODUCT_NAME: Record<ProductId, string> = {
  docs: "Docs & PDF",
  media: "Media Downloader",
  qr: "QR Forge",
};

/** Solid swatch per product, used next to tool names */
export const PRODUCT_SWATCH: Record<ProductId, string> = {
  docs: "bg-docs",
  media: "bg-media",
  qr: "bg-qr-mark",
};
