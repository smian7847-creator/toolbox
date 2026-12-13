import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/content/faq";

/**
 * Native <details> elements: keyboard and screen-reader support built in,
 * no JavaScript, and the answers are in the HTML for search engines.
 */
export function FaqList({ items }: { items: readonly Pick<FaqItem, "question" | "answer">[] }) {
  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item) => (
        <details key={item.question} className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-foreground [&::-webkit-details-marker]:hidden">
            {item.question}
            <ChevronDown
              className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="mt-2 leading-relaxed text-soft">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
