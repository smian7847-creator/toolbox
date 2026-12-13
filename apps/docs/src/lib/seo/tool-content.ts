/**
 * Search content for every tool page: the page title and description, a short
 * direct answer, the steps, and common questions. Answer engines quote these,
 * so every sentence must stay true to what the tool really does.
 */

import type { ProcessingTool } from "@/types/api";

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolContent {
  /** Page title, up to about 60 characters before " | uLovepdf" */
  title: string;
  /** Search result snippet, up to about 155 characters */
  description: string;
  /** One or two sentences that answer "how do I ..." directly */
  answer: string;
  steps: [string, string, string];
  faqs: ToolFaq[];
  /** Tools worth suggesting next, by id */
  related: ProcessingTool[];
}

/** Facts shared by every tool, kept in one place so they stay consistent. */
export const COMMON_FAQS: ToolFaq[] = [
  {
    q: "Is it free?",
    a: "Yes. Every tool on uLovepdf is free to use, with no watermark added to your file.",
  },
  {
    q: "What happens to my files?",
    a: "Uploaded and processed files are deleted from the server automatically within a few hours. The download link for a finished file expires after 30 minutes.",
  },
  {
    q: "How big can a file be?",
    a: "Each file can be up to 100 MB.",
  },
];

type Content = Partial<Record<ProcessingTool, ToolContent>>;

export const TOOL_CONTENT: Content = {
  merge_pdf: {
    title: "Merge PDF Files Online Free – Combine PDFs into One",
    description: "Combine up to 20 PDF files into one document in the order you choose. Free, no watermark, works on phone and computer.",
    answer: "To merge PDF files, upload up to 20 PDFs, drag them into the order you want and press Merge PDFs. You get a single PDF to download.",
    steps: ["Upload the PDF files you want to combine.", "Drag the files into the right order.", "Press Merge PDFs and download the combined file."],
    faqs: [
      { q: "How many PDFs can I merge at once?", a: "Up to 20 PDF files in one go." },
      { q: "Can I choose the order of the files?", a: "Yes. Drag the files into the order you want before merging; the pages follow that order." },
      { q: "Does merging lower the quality?", a: "No. The pages are copied as they are, so text and images keep their original quality." },
    ],
    related: ["split_pdf", "organize_pdf", "compress_pdf"],
  },
  split_pdf: {
    title: "Split PDF Online Free – Extract Pages from a PDF",
    description: "Split a PDF into separate files by page ranges, every N pages, or odd and even pages. Free, no sign-up, no watermark.",
    answer: "To split a PDF, upload it, choose page ranges, specific pages or every N pages, and press Split. Each part is saved as its own PDF.",
    steps: ["Upload the PDF you want to split.", "Choose how to split: page ranges, specific pages, every N pages, or odd and even pages.", "Press Split and download the new files."],
    faqs: [
      { q: "Can I take out just one page?", a: "Yes. Choose specific pages and enter the page number to save it as its own PDF." },
      { q: "Can I split a PDF into equal parts?", a: "Yes. Use the every N pages option, for example every 5 pages." },
      { q: "Is the original PDF changed?", a: "No. Your original file stays as it is; the split parts are new files." },
    ],
    related: ["merge_pdf", "delete_pages", "organize_pdf"],
  },
  compress_pdf: {
    title: "Compress PDF Online Free – Reduce PDF File Size",
    description: "Make a PDF smaller for email and uploads. Choose screen, standard, printer or prepress quality. Free and without a watermark.",
    answer: "To reduce a PDF's size, upload it, pick a compression level (screen gives the smallest file, prepress keeps the most detail) and download the smaller PDF.",
    steps: ["Upload the PDF you want to make smaller.", "Choose a compression level: screen, standard, printer or prepress.", "Press Compress and download the smaller file."],
    faqs: [
      { q: "Which compression level should I pick?", a: "Screen gives the smallest file and suits email and phones. Printer and prepress keep more image detail for printing." },
      { q: "How much smaller will my PDF get?", a: "It depends on the file. PDFs with many large photos shrink the most; text-only PDFs are already small and change little." },
      { q: "Will the text still be sharp?", a: "Yes. Compression mainly reduces image resolution; text stays sharp at every level." },
    ],
    related: ["merge_pdf", "pdf_to_image", "split_pdf"],
  },
  pdf_to_word: {
    title: "PDF to Word Converter Online Free – PDF to DOCX",
    description: "Convert a PDF into an editable Word document (DOCX) for free. No sign-up, no watermark. Scanned PDFs can be made editable with OCR.",
    answer: "To convert a PDF to Word, upload the PDF and press Convert. You get a DOCX file you can edit in Microsoft Word, Google Docs or LibreOffice.",
    steps: ["Upload the PDF you want to edit.", "Press Convert to Word.", "Download the DOCX file and open it in Word or Google Docs."],
    faqs: [
      { q: "Will the layout stay the same?", a: "Text, headings, tables and images are kept as close to the original as possible. Very complex layouts may need small fixes afterwards." },
      { q: "Can I convert a scanned PDF to Word?", a: "A scanned PDF is a picture of text. Run it through OCR PDF first to make the text readable, then convert it to Word." },
      { q: "Which Word format do I get?", a: "A .docx file, which opens in Microsoft Word, Google Docs, Pages and LibreOffice." },
    ],
    related: ["word_to_pdf", "ocr_pdf", "pdf_to_excel"],
  },
  pdf_to_excel: {
    title: "PDF to Excel Converter Online Free – PDF to XLSX",
    description: "Turn tables in a PDF into an editable Excel spreadsheet (XLSX). Free, no sign-up and no watermark.",
    answer: "To convert a PDF to Excel, upload the PDF and press Convert. Tables in the PDF become rows and columns in an XLSX spreadsheet.",
    steps: ["Upload the PDF that contains tables.", "Press Convert to Excel.", "Download the XLSX file and open it in Excel or Google Sheets."],
    faqs: [
      { q: "Does it work with bank statements and invoices?", a: "Yes, when the PDF contains real text. Clear tables with lines or even spacing convert best." },
      { q: "What about scanned PDFs?", a: "Scanned pages are pictures. Make them searchable with OCR PDF first, then convert." },
      { q: "Which spreadsheet format do I get?", a: "An .xlsx file that opens in Excel, Google Sheets, Numbers and LibreOffice." },
    ],
    related: ["excel_to_pdf", "pdf_to_word", "ocr_pdf"],
  },
  word_to_pdf: {
    title: "Word to PDF Converter Online Free – DOCX to PDF",
    description: "Convert Word documents (DOC, DOCX) to PDF with the layout, fonts and images kept. Free, no sign-up, no watermark.",
    answer: "To convert Word to PDF, upload your DOC or DOCX file and press Convert. The PDF keeps your layout and looks the same on every device.",
    steps: ["Upload the Word document.", "Press Convert to PDF.", "Download the PDF."],
    faqs: [
      { q: "Which Word files are supported?", a: "DOCX and the older DOC format." },
      { q: "Will my fonts and images be kept?", a: "Yes. Layout, images and tables are kept. A rare font that is not installed on the server is replaced with a similar one." },
      { q: "Can I convert on my phone?", a: "Yes. The converter works in the browser on Android, iPhone and computers." },
    ],
    related: ["pdf_to_word", "merge_pdf", "compress_pdf"],
  },
  powerpoint_to_pdf: {
    title: "PowerPoint to PDF Converter Online Free – PPTX to PDF",
    description: "Convert PowerPoint slides (PPT, PPTX) to a PDF that anyone can open. Free, no sign-up, no watermark.",
    answer: "To convert PowerPoint to PDF, upload the PPT or PPTX file and press Convert. Each slide becomes one page of the PDF.",
    steps: ["Upload the PowerPoint file.", "Press Convert to PDF.", "Download the PDF with one slide per page."],
    faqs: [
      { q: "Are animations kept?", a: "No. A PDF is a fixed document, so each slide is saved as it looks at the end of its animations." },
      { q: "Which formats are supported?", a: "PPTX and the older PPT format." },
      { q: "Can I make the PDF smaller afterwards?", a: "Yes. Use Compress PDF on the result to reduce its size for email." },
    ],
    related: ["pdf_to_image", "compress_pdf", "merge_pdf"],
  },
  excel_to_pdf: {
    title: "Excel to PDF Converter Online Free – XLSX to PDF",
    description: "Convert Excel spreadsheets (XLS, XLSX) to PDF for sharing and printing. Free, no sign-up and no watermark.",
    answer: "To convert Excel to PDF, upload the XLS or XLSX file and press Convert. Each sheet is laid out on PDF pages ready to share or print.",
    steps: ["Upload the Excel file.", "Press Convert to PDF.", "Download the PDF."],
    faqs: [
      { q: "Are all sheets converted?", a: "Yes. Every sheet in the workbook is included in the PDF." },
      { q: "My table is too wide for one page. What can I do?", a: "Set the print area and page orientation in Excel before converting; the converter follows the workbook's page setup." },
      { q: "Can I turn the PDF back into Excel?", a: "Yes, with PDF to Excel." },
    ],
    related: ["pdf_to_excel", "merge_pdf", "compress_pdf"],
  },
  edit_pdf: {
    title: "Edit PDF Online Free – Add and Change Text in a PDF",
    description: "Edit a PDF in your browser: add text, change existing text, and choose the font and colour. Free, no sign-up, no watermark.",
    answer: "To edit a PDF, upload it, click where you want to add or change text, type, then save. You download the edited PDF.",
    steps: ["Upload the PDF you want to edit.", "Click on a page to add text, or select existing text to change it, and choose font and colour.", "Save and download the edited PDF."],
    faqs: [
      { q: "Can I change text that is already in the PDF?", a: "Yes, when the PDF contains real text. Text inside a scanned image cannot be changed directly." },
      { q: "Which fonts can I use?", a: "Arial or Helvetica, Times New Roman, Georgia and Courier, in several colours." },
      { q: "Do I need to install anything?", a: "No. Editing happens in the browser on any phone or computer." },
    ],
    related: ["sign_pdf", "pdf_forms", "watermark_pdf"],
  },
  pdf_to_image: {
    title: "PDF to JPG Converter Online Free – Save PDF Pages as Images",
    description: "Turn PDF pages into JPG or PNG images at 72, 150 or 300 dpi. Free, no sign-up and no watermark.",
    answer: "To convert a PDF to JPG, upload the PDF, choose JPG or PNG and the resolution, and press Convert. Each page becomes an image.",
    steps: ["Upload the PDF.", "Choose JPG or PNG and a resolution: 72, 150 or 300 dpi.", "Press Convert and download the images."],
    faqs: [
      { q: "Which resolution should I choose?", a: "72 dpi suits screens and messages, 150 dpi is a good all-round choice, and 300 dpi is best for printing." },
      { q: "JPG or PNG?", a: "JPG makes smaller files for photos. PNG keeps text and line drawings perfectly sharp." },
      { q: "Is every page converted?", a: "Yes, each page of the PDF becomes its own image." },
    ],
    related: ["image_to_pdf", "compress_pdf", "split_pdf"],
  },
  image_to_pdf: {
    title: "JPG to PDF Converter Online Free – Images to PDF",
    description: "Combine up to 20 JPG or PNG images into one PDF, in A4 or Letter size. Free, no sign-up, no watermark.",
    answer: "To convert images to PDF, upload up to 20 JPG or PNG files, put them in order, pick a page size and press Convert. You get one PDF.",
    steps: ["Upload your JPG or PNG images.", "Arrange them in order and choose A4 or Letter page size.", "Press Convert and download the PDF."],
    faqs: [
      { q: "How many images can I put in one PDF?", a: "Up to 20 images at a time." },
      { q: "Can I turn phone photos of documents into a PDF?", a: "Yes. Upload the photos in page order; each photo becomes one page." },
      { q: "Which image formats are supported?", a: "JPG and PNG." },
    ],
    related: ["pdf_to_image", "merge_pdf", "ocr_pdf"],
  },
  sign_pdf: {
    title: "Sign PDF Online Free – Add Your Signature to a PDF",
    description: "Draw, type or upload your signature and place it on any page of a PDF. Free, no sign-up and no watermark.",
    answer: "To sign a PDF, upload it, create your signature by drawing, typing or uploading a picture, place it on the page and download the signed PDF.",
    steps: ["Upload the PDF you need to sign.", "Draw, type or upload your signature and place it on the page; add a date or name if needed.", "Download the signed PDF."],
    faqs: [
      { q: "Can I sign on my phone?", a: "Yes. Draw your signature with your finger on a phone or tablet." },
      { q: "Can I add the date and my name?", a: "Yes. Add text fields such as full name and date next to your signature." },
      { q: "Is this a certified digital signature?", a: "It is an electronic signature placed on the page, which is accepted for many everyday documents. It is not a certificate-based digital signature." },
    ],
    related: ["pdf_forms", "edit_pdf", "password_protect"],
  },
  watermark_pdf: {
    title: "Add Watermark to PDF Online Free – Text Stamp",
    description: "Stamp text such as CONFIDENTIAL or DRAFT on every page of a PDF. Choose position, colour and opacity. Free, no sign-up.",
    answer: "To watermark a PDF, upload it, type the watermark text, choose its position, colour and transparency, and press Add watermark.",
    steps: ["Upload the PDF.", "Type the watermark text and choose diagonal, horizontal or vertical placement, colour and opacity.", "Press Add watermark and download the PDF."],
    faqs: [
      { q: "Can I make the watermark see-through?", a: "Yes. Set the opacity so the text underneath stays readable." },
      { q: "Is the watermark added to every page?", a: "Yes, to all pages of the document." },
      { q: "Can someone remove the watermark?", a: "The watermark is drawn into the page, so it cannot simply be switched off. For stronger protection, also add a password with Protect PDF." },
    ],
    related: ["password_protect", "page_numbers", "edit_pdf"],
  },
  rotate_pdf: {
    title: "Rotate PDF Online Free – Turn PDF Pages and Save",
    description: "Rotate PDF pages 90° or 180° and save them that way. Rotate all pages or only the ones you pick. Free and without a watermark.",
    answer: "To rotate a PDF, upload it, choose 90° clockwise, 90° counter-clockwise or 180°, and save. The pages stay rotated when the file is opened again.",
    steps: ["Upload the PDF.", "Choose the rotation and which pages to turn.", "Press Rotate and download the PDF."],
    faqs: [
      { q: "Will the rotation be saved?", a: "Yes. The new orientation is saved in the file, unlike rotating the view in a PDF reader." },
      { q: "Can I rotate only some pages?", a: "Yes. Pick the pages to turn and leave the rest as they are." },
      { q: "Does rotating reduce quality?", a: "No. The pages are turned without being re-compressed." },
    ],
    related: ["organize_pdf", "crop_pdf", "delete_pages"],
  },
  delete_pages: {
    title: "Delete Pages from PDF Online Free – Remove PDF Pages",
    description: "Remove unwanted pages from a PDF by page number or range and keep the rest. Free, no sign-up, no watermark.",
    answer: "To delete pages from a PDF, upload it, select the pages or ranges to remove, and press Delete pages. The new PDF keeps all other pages.",
    steps: ["Upload the PDF.", "Select the pages to remove.", "Press Delete pages and download the PDF."],
    faqs: [
      { q: "Can I delete several pages at once?", a: "Yes. Select single pages or ranges such as 3-7." },
      { q: "Is the original file changed?", a: "No. You download a new PDF; your original stays as it is." },
      { q: "Can I keep only a few pages instead?", a: "Yes. Split PDF lets you save just the pages you want as a new file." },
    ],
    related: ["split_pdf", "organize_pdf", "merge_pdf"],
  },
  password_protect: {
    title: "Protect PDF with Password Online Free – Encrypt PDF",
    description: "Add a password to a PDF and choose whether printing and copying are allowed. Free, no sign-up and no watermark.",
    answer: "To password-protect a PDF, upload it, enter a password, choose whether printing and copying are allowed, and press Protect. The PDF then asks for the password when opened.",
    steps: ["Upload the PDF.", "Enter a password and choose whether to allow printing and copying.", "Press Protect and download the encrypted PDF."],
    faqs: [
      { q: "What if I forget the password?", a: "We do not keep your password, so it cannot be recovered. Store it somewhere safe." },
      { q: "Can I stop people printing or copying?", a: "Yes. Turn off printing or text and image copying before you protect the file." },
      { q: "How do I remove the password later?", a: "Use Unlock PDF with the password to save an unprotected copy." },
    ],
    related: ["unlock_pdf", "redact_pdf", "watermark_pdf"],
  },
  unlock_pdf: {
    title: "Unlock PDF Online Free – Remove a PDF Password",
    description: "Remove the password and restrictions from a PDF you can open, so it no longer asks for a password. Free, no sign-up.",
    answer: "To unlock a PDF, upload it, enter its current password and press Unlock. You download a copy that opens without a password.",
    steps: ["Upload the protected PDF.", "Enter the current password.", "Press Unlock and download the unprotected copy."],
    faqs: [
      { q: "Can it unlock a PDF without the password?", a: "No. You need to know the password; this tool removes protection from files you are allowed to open." },
      { q: "Does it remove printing and copying limits?", a: "Yes. The unlocked copy has no restrictions." },
      { q: "Is the content changed?", a: "No. Only the password and restrictions are removed." },
    ],
    related: ["password_protect", "pdf_to_word", "compress_pdf"],
  },
  ocr_extraction: {
    title: "Extract Text from Image or PDF Online Free – OCR",
    description: "Read the text from a photo, scan or PDF with OCR and copy it or save it as a .txt file. Supports English, Arabic, Chinese and more.",
    answer: "To extract text from an image or scanned PDF, upload the file, choose the language and press Extract text. You can copy the text or download it as a .txt file.",
    steps: ["Upload a JPG, PNG or PDF.", "Choose the language of the text.", "Press Extract text, then copy it or download a .txt file."],
    faqs: [
      { q: "Which languages are supported?", a: "English, Arabic, Chinese (Simplified), French, German, Italian, Japanese, Portuguese and Spanish." },
      { q: "Does it work with phone photos?", a: "Yes. Sharp, well-lit photos taken straight on give the best results." },
      { q: "Can I keep the PDF and make it searchable instead?", a: "Yes. Use OCR PDF to add a hidden text layer to the PDF itself." },
    ],
    related: ["ocr_pdf", "image_to_pdf", "pdf_to_word"],
  },
  organize_pdf: {
    title: "Organize PDF Pages Online Free – Reorder, Rotate, Delete",
    description: "Drag PDF pages into a new order, rotate or remove pages, and combine up to 5 PDFs. Free, no sign-up, no watermark.",
    answer: "To reorder PDF pages, upload the PDF, drag the page thumbnails into the order you want, remove or rotate pages if needed, and save.",
    steps: ["Upload one or more PDFs (up to 5).", "Drag pages into order, and rotate or remove pages.", "Save and download the organised PDF."],
    faqs: [
      { q: "Can I move pages between different PDFs?", a: "Yes. Upload up to 5 PDFs and arrange their pages into one document." },
      { q: "Can I see the pages while sorting?", a: "Yes. Each page is shown as a thumbnail you can drag." },
      { q: "Does it change the page quality?", a: "No. Pages are moved without being re-compressed." },
    ],
    related: ["merge_pdf", "delete_pages", "rotate_pdf"],
  },
  page_numbers: {
    title: "Add Page Numbers to PDF Online Free",
    description: "Number the pages of a PDF in formats like 1, Page 1 or Page 1 of 10. Choose the position and font. Free, no sign-up.",
    answer: "To add page numbers to a PDF, upload it, choose the format and position, and press Add page numbers.",
    steps: ["Upload the PDF.", "Choose the number format, position and font.", "Press Add page numbers and download the PDF."],
    faqs: [
      { q: "Which number formats can I use?", a: "A plain number, Page {n}, Page {n} of {total}, or your own custom format." },
      { q: "Can I skip the cover page?", a: "Yes. Choose the page number to start from, for example page 2." },
      { q: "Where can the numbers go?", a: "At the top or bottom of the page, on the left, centre or right." },
    ],
    related: ["watermark_pdf", "merge_pdf", "organize_pdf"],
  },
  crop_pdf: {
    title: "Crop PDF Online Free – Trim PDF Margins",
    description: "Cut away white margins or crop PDF pages to a custom area, with a live preview. Free, no sign-up and no watermark.",
    answer: "To crop a PDF, upload it, choose a preset margin trim or draw a custom crop area on the preview, and save.",
    steps: ["Upload the PDF.", "Pick a preset such as trim margins, or draw a custom crop area.", "Press Crop and download the PDF."],
    faqs: [
      { q: "Can I crop all pages the same way?", a: "Yes. Apply the crop to every page, or only to the page you are viewing." },
      { q: "Is the cut part deleted?", a: "The visible page area is reduced to your crop; the result shows only the area you kept." },
      { q: "Can I see the result first?", a: "Yes. A live preview of the page shows the crop area." },
    ],
    related: ["rotate_pdf", "compress_pdf", "organize_pdf"],
  },
  repair_pdf: {
    title: "Repair PDF Online Free – Fix a Damaged PDF File",
    description: "Try to recover a PDF that will not open or shows errors. The repaired copy keeps as much content as possible. Free, no sign-up.",
    answer: "To repair a damaged PDF, upload it and press Repair. The tool rebuilds the file structure and gives you a copy that opens normally where possible.",
    steps: ["Upload the damaged PDF.", "Press Repair.", "Download the repaired copy."],
    faqs: [
      { q: "Can every broken PDF be fixed?", a: "Many files with structure errors can be recovered. A file that is mostly missing or empty cannot be restored." },
      { q: "Will I lose content?", a: "The tool keeps everything it can read. Badly damaged pages may be missing from the result." },
      { q: "Why do PDFs get damaged?", a: "Usually from an interrupted download or upload, a full disk, or a program that saved the file incorrectly." },
    ],
    related: ["compress_pdf", "pdf_to_pdfa", "unlock_pdf"],
  },
  html_to_pdf: {
    title: "HTML to PDF Converter Online Free",
    description: "Convert an HTML or plain text file into a PDF with its headings, paragraphs, lists and tables laid out on pages. Free, no sign-up.",
    answer: "To convert HTML to PDF, upload an .html file and press Convert. The page is rendered and saved as a PDF.",
    steps: ["Upload the HTML file.", "Press Convert to PDF.", "Download the PDF."],
    faqs: [
      { q: "Is the styling kept?", a: "Common HTML and CSS such as headings, fonts, colours, lists and tables are laid out in the PDF." },
      { q: "Can I convert a live web page by its address?", a: "No. Save the page as an .html file first, then upload that file." },
      { q: "Can I convert plain text?", a: "Yes. Plain text files are also accepted." },
    ],
    related: ["word_to_pdf", "compress_pdf", "merge_pdf"],
  },
  pdf_to_pdfa: {
    title: "PDF to PDF/A Converter Online Free – Archive PDFs",
    description: "Convert a PDF to PDF/A (1b, 2b, 3b and more) for long-term archiving and official submissions. Free, no sign-up.",
    answer: "To convert a PDF to PDF/A, upload it, choose the PDF/A version your organisation asks for (PDF/A-2b is the most common) and press Convert.",
    steps: ["Upload the PDF.", "Choose a PDF/A version such as PDF/A-1b, 2b or 3b.", "Press Convert and download the archive-ready PDF."],
    faqs: [
      { q: "What is PDF/A?", a: "PDF/A is an ISO standard version of PDF for long-term archiving. Fonts are embedded so the file looks the same years later." },
      { q: "Which version should I choose?", a: "Use the one your court, university or office asks for. If none is given, PDF/A-2b is a safe choice." },
      { q: "Can I still open the file normally?", a: "Yes. A PDF/A file opens in any PDF reader." },
    ],
    related: ["compress_pdf", "repair_pdf", "sign_pdf"],
  },
  redact_pdf: {
    title: "Redact PDF Online Free – Black Out Sensitive Text",
    description: "Permanently remove names, phone numbers, emails, ID numbers and other sensitive text from a PDF. Free, no sign-up.",
    answer: "To redact a PDF, upload it, choose what to find (such as names, emails, phone or ID numbers) or select text yourself, and press Redact. The text is removed, not just covered.",
    steps: ["Upload the PDF.", "Choose what to redact, such as names, addresses, phones and emails, or ID numbers.", "Press Redact and download the cleaned PDF."],
    faqs: [
      { q: "Is the text really removed?", a: "Yes. Redacted text is removed from the file, not just hidden under a black box, so it cannot be copied out." },
      { q: "What can it find automatically?", a: "Person and company names, addresses, phone numbers and emails, dates of birth, ID and account numbers, and medical record numbers." },
      { q: "Should I check the result?", a: "Yes. Always look over the redacted file before sharing it, as automatic detection can miss unusual formats." },
    ],
    related: ["password_protect", "watermark_pdf", "edit_pdf"],
  },
  pdf_forms: {
    title: "Fill PDF Forms Online Free – Fill and Save PDF Forms",
    description: "Type into PDF form fields, add text where there are no fields, and save the filled form. Free, no sign-up, no watermark.",
    answer: "To fill a PDF form, upload it, click each field and type your answers, then download the filled PDF.",
    steps: ["Upload the PDF form.", "Click the fields and type your answers, or add text boxes where needed.", "Download the filled form."],
    faqs: [
      { q: "What if the PDF has no fillable fields?", a: "Add your own text boxes anywhere on the page and type into them." },
      { q: "Can I sign the form too?", a: "Yes. After filling it, use Sign PDF to add your signature." },
      { q: "Will my answers be saved in the file?", a: "Yes. The downloaded PDF contains everything you typed." },
    ],
    related: ["sign_pdf", "edit_pdf", "merge_pdf"],
  },
  ocr_pdf: {
    title: "OCR PDF Online Free – Make a Scanned PDF Searchable",
    description: "Turn a scanned PDF into a searchable PDF with selectable text, in English, Arabic, Chinese and more. Free, no sign-up.",
    answer: "To make a scanned PDF searchable, upload it, choose the language and press OCR. The PDF looks the same but you can search, select and copy its text.",
    steps: ["Upload the scanned PDF.", "Choose the document language.", "Press OCR and download the searchable PDF."],
    faqs: [
      { q: "What does OCR do?", a: "OCR (optical character recognition) reads the letters in a scanned image and adds them as text, so you can search and copy." },
      { q: "Will the PDF look different?", a: "No. The pages look the same; an invisible text layer is added behind them." },
      { q: "Which languages are supported?", a: "English, Arabic, Chinese (Simplified), French, German, Italian, Japanese, Portuguese and Spanish." },
    ],
    related: ["ocr_extraction", "pdf_to_word", "compress_pdf"],
  },
  compare_pdf: {
    title: "Compare PDF Files Online Free – Find Differences",
    description: "Compare two versions of a PDF side by side and see what text was added, removed or changed. Free, no sign-up.",
    answer: "To compare two PDFs, upload the old and the new version and press Compare. Added, removed and changed text is highlighted.",
    steps: ["Upload the original PDF and the new version.", "Press Compare.", "Review the highlighted differences."],
    faqs: [
      { q: "What kind of changes are shown?", a: "Text that was added, removed or changed between the two files." },
      { q: "Do the files need the same number of pages?", a: "No. The text is compared even if pages were added or removed." },
      { q: "Can it compare scanned PDFs?", a: "Scanned pages are pictures. Run OCR PDF on both files first." },
    ],
    related: ["merge_pdf", "ocr_pdf", "edit_pdf"],
  },
};
