import { DOC_GROUPS, MEDIA_TOOLS, QR_TOOLS, type Tool } from "@/lib/tools";
import { PRODUCTS, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * llms.txt (llmstxt.org): a plain summary of the site for AI assistants and
 * answer engines, with a link to every tool.
 */
const list = (tools: Tool[]) => tools.map((t) => `- [${t.name}](${SITE_URL}${t.href})`).join("\n");

export function GET() {
  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

All tools work in the browser on phones and computers. They are free to use and most need no account.

## Products

${PRODUCTS.map((p) => `- [${p.name}](${SITE_URL}${p.path}): ${p.description}`).join("\n")}

## PDF tools (Docs & PDF)

${DOC_GROUPS.map((g) => `### ${g.title}\n\n${list(g.tools)}`).join("\n\n")}

## Video and audio (Media Downloader)

${list(MEDIA_TOOLS)}

## QR codes (QR Forge)

${list(QR_TOOLS)}
- [All QR code types](${SITE_URL}/qr/qr)
- [QR code questions and answers](${SITE_URL}/qr/faq)

## What happens to files

- PDF uploads are deleted automatically within a few hours. The download link for a finished file expires after 30 minutes.
- Finished video and audio downloads are removed from the server after 24 hours.
- QR codes are drawn in the browser; the text, Wi-Fi password or contact entered is never uploaded.
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
