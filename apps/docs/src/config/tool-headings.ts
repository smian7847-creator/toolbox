import type { ToolConfig } from "./tools";
import type { ProcessingTool } from "@/types/api";

/**
 * Main heading (h1) of each tool page, worded the way people search for the
 * tool, e.g. "PDF to Word Converter" rather than just "PDF to Word".
 */
const HEADINGS: Partial<Record<ProcessingTool, string>> = {
  merge_pdf: "Merge PDF Files",
  split_pdf: "Split PDF Files",
  compress_pdf: "Compress PDF Files",
  pdf_to_word: "PDF to Word Converter",
  pdf_to_excel: "PDF to Excel Converter",
  word_to_pdf: "Word to PDF Converter",
  powerpoint_to_pdf: "PowerPoint to PDF Converter",
  excel_to_pdf: "Excel to PDF Converter",
  edit_pdf: "Edit PDF Online",
  pdf_to_image: "PDF to JPG Converter",
  image_to_pdf: "JPG to PDF Converter",
  sign_pdf: "Sign PDF Online",
  watermark_pdf: "Add Watermark to PDF",
  rotate_pdf: "Rotate PDF Pages",
  delete_pages: "Delete Pages from PDF",
  password_protect: "Protect PDF with a Password",
  unlock_pdf: "Unlock PDF",
  ocr_extraction: "Extract Text from Image or PDF (OCR)",
  organize_pdf: "Organize PDF Pages",
  page_numbers: "Add Page Numbers to PDF",
  crop_pdf: "Crop PDF",
  repair_pdf: "Repair PDF",
  html_to_pdf: "HTML to PDF Converter",
  pdf_to_pdfa: "PDF to PDF/A Converter",
  redact_pdf: "Redact PDF",
  pdf_forms: "Fill PDF Forms",
  ocr_pdf: "OCR PDF: Make a Scanned PDF Searchable",
  compare_pdf: "Compare PDF Files",
};

export function toolHeading(tool: ToolConfig): string {
  return HEADINGS[tool.id] ?? tool.name;
}
