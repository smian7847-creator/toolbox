import Link from "next/link";
import { TOOL_BY_ID } from "@/config/tools";
import { COMMON_FAQS, TOOL_CONTENT } from "@/lib/seo/tool-content";
import { BRAND, DOCS_URL, SITE_URL } from "@/lib/seo/site";
import type { ProcessingTool } from "@/types/api";
import { JsonLd } from "./json-ld";

/**
 * Help text under a tool: a direct answer, the steps and common questions,
 * plus the same facts as structured data. Rendered on the server, so search
 * engines and AI answer engines read it without running the tool.
 */
export function ToolSeo({ id }: { id: ProcessingTool }) {
  const tool = TOOL_BY_ID[id];
  const content = TOOL_CONTENT[id];
  if (!tool || !content) return null;

  const url = `${DOCS_URL}${tool.route}`;
  const faqs = [...content.faqs, ...COMMON_FAQS];
  const related = content.related.map((r) => TOOL_BY_ID[r]).filter(Boolean);

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: `${tool.name} – ${BRAND}`,
        url,
        description: content.description,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any (works in the browser)",
        browserRequirements: "Requires a modern web browser",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "HowTo",
        name: `How to use ${tool.name}`,
        description: content.answer,
        totalTime: "PT1M",
        tool: { "@type": "HowToTool", name: "A web browser" },
        step: content.steps.map((text, i) => ({
          "@type": "HowToStep",
          position: i + 1,
          name: `Step ${i + 1}`,
          text,
          url: `${url}#how-to`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "PDF tools", item: `${DOCS_URL}/tools` },
          { "@type": "ListItem", position: 3, name: tool.name, item: url },
        ],
      },
    ],
  };

  return (
    <section
      aria-labelledby="tool-help-title"
      className="relative z-10 mx-auto max-w-2xl px-4 pb-16 sm:px-6"
    >
      <JsonLd data={data} />
      <div className="border border-border bg-card/80 p-5 backdrop-blur-md sm:p-7">
        <h2 id="tool-help-title" className="text-lg font-bold tracking-tight text-foreground">
          How to use {tool.name}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">{content.answer}</p>

        <ol id="how-to" className="mt-5 space-y-3">
          {content.steps.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm leading-relaxed text-foreground/90">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-foreground text-xs font-bold text-background">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <h2 className="mt-8 text-lg font-bold tracking-tight text-foreground">Questions about {tool.name}</h2>
        <dl className="mt-3 divide-y divide-border border-y border-border">
          {faqs.map((f) => (
            <div key={f.q} className="py-3">
              <dt className="text-sm font-semibold text-foreground">{f.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.a}</dd>
            </div>
          ))}
        </dl>

        {related.length > 0 && (
          <>
            <h2 className="mt-8 text-sm font-bold uppercase tracking-wider text-muted-foreground">Related tools</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {related.map((r) => (
                <li key={r.id}>
                  <Link
                    href={r.route}
                    className="inline-flex min-h-[40px] items-center border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
