"use client";

import { useId, useState } from "react";
import { Search } from "lucide-react";
import { ALL_TOOLS, PRODUCT_NAME, PRODUCT_SWATCH } from "@/lib/tools";
import { trackPlatformEvent } from "./platform-events";
import { TrackedLink } from "./tracked-link";

const MAX_RESULTS = 5;

const toWords = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** Matches the start of words, so "word" finds Word tools but not "password". */
function findTools(query: string) {
  const words = toWords(query);
  if (words.length === 0) return [];
  return ALL_TOOLS.filter((t) => {
    const text = toWords(`${t.name} ${t.keywords ?? ""} ${PRODUCT_NAME[t.product]}`);
    return words.every((w) => text.some((candidate) => candidate.startsWith(w)));
  }).slice(0, MAX_RESULTS);
}

export function TaskFinder({ className }: { className?: string }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const results = findTools(query);
  const searching = query.trim().length > 0;

  return (
    <div className={className}>
      <form
        role="search"
        className="relative"
        onSubmit={(e) => {
          e.preventDefault();
          if (!results[0]) return;
          trackPlatformEvent("hub", "tool_opened", { tool: results[0].name });
          window.location.assign(results[0].href);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setQuery("");
        }}
      >
        <label htmlFor={id} className="sr-only">
          Search tools
        </label>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/60" />
          <input
            id={id}
            type="text"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools"
            className="h-11 w-full border-2 border-ink bg-paper pl-10 pr-3 text-base placeholder:text-ink/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-media"
          />
        </div>

        {searching && (
          <div className="absolute left-0 top-full z-20 w-full min-w-72 border-2 border-t-0 border-ink bg-paper">
            {results.length > 0 ? (
              <ul>
                {results.map((t) => (
                  <li key={t.href} className="border-b border-ink/10 last:border-b-0">
                    <TrackedLink
                      tool={t.name}
                      href={t.href}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper focus-visible:outline-none"
                    >
                      <span aria-hidden="true" className={`h-3 w-3 shrink-0 ${PRODUCT_SWATCH[t.product]}`} />
                      <span className="font-medium">{t.name}</span>
                      <span className="ml-auto hidden text-sm opacity-70 lg:inline">{PRODUCT_NAME[t.product]}</span>
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-3 text-sm">
                No tool matches that.{" "}
                <a href="#tools" className="font-semibold underline underline-offset-4">
                  See the full list
                </a>
              </p>
            )}
          </div>
        )}
        <p role="status" className="sr-only">
          {searching ? `${results.length} matching tools` : ""}
        </p>
      </form>
    </div>
  );
}
