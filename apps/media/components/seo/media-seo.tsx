import { BRAND, MEDIA_FAQS, MEDIA_URL, SITE_URL } from '@/lib/seo/site';
import { JsonLd } from './json-ld';

interface MediaSeoProps {
  /** Path under /media, e.g. "" for the home page or "/audio" */
  path: string;
  /** Name of this tool, e.g. "Video downloader" */
  name: string;
  /** Search snippet for the tool */
  description: string;
  /** One or two sentences that answer "how do I ..." directly */
  answer: string;
  steps: [string, string, string];
}

/**
 * How-to steps and common questions under a downloader page, plus the same facts
 * as structured data. Rendered on the server so search and AI engines can read it.
 */
export function MediaSeo({ path, name, description, answer, steps }: MediaSeoProps) {
  const url = `${MEDIA_URL}${path}`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${url}#app`,
        name: `${name} – ${BRAND}`,
        url,
        description,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any (works in the browser)',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'HowTo',
        name: `How to use the ${name.toLowerCase()}`,
        description: answer,
        totalTime: 'PT2M',
        step: steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, name: `Step ${i + 1}`, text })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: MEDIA_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: BRAND, item: MEDIA_URL },
          ...(path ? [{ '@type': 'ListItem', position: 3, name, item: url }] : []),
        ],
      },
    ],
  };

  return (
    <section aria-labelledby="media-help-title" className="relative z-10 mx-auto max-w-3xl">
      <JsonLd data={data} />
      <div className="rounded-3xl border border-orange-200/70 bg-white/90 p-6 shadow-md shadow-orange-500/5 backdrop-blur-sm sm:p-8">
        <h2 id="media-help-title" className="text-2xl font-extrabold tracking-tight text-slate-900">
          How to use the {name.toLowerCase()}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">{answer}</p>
        <ol className="mt-5 space-y-3">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm leading-relaxed text-slate-700 sm:text-base">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FF6B00] text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>

        <h2 className="mt-10 text-2xl font-extrabold tracking-tight text-slate-900">Questions and answers</h2>
        <dl className="mt-3 divide-y divide-orange-100 border-y border-orange-100">
          {MEDIA_FAQS.map((f) => (
            <div key={f.q} className="py-4">
              <dt className="text-sm font-bold text-slate-900 sm:text-base">{f.q}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-slate-600">{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
