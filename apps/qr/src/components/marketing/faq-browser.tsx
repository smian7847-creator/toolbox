"use client";

import { useState } from "react";
import { cn } from "cn";
import { FAQ_CATEGORIES, FAQ_ITEMS, type FaqCategory } from "@/content/faq";
import { FaqList } from "./faq-list";

const ALL = "All" as const;

export function FaqBrowser() {
  const [category, setCategory] = useState<FaqCategory | typeof ALL>(ALL);

  const visible =
    category === ALL ? FAQ_ITEMS : FAQ_ITEMS.filter((item) => item.category === category);

  return (
    <div>
      <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-x-6 gap-y-2 border-b border-border">
        {[ALL, ...FAQ_CATEGORIES].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
            className={cn(
              "-mb-px cursor-pointer border-b-2 pb-2.5 text-[15px] transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
              category === value
                ? "border-primary font-medium text-link"
                : "border-transparent text-soft hover:text-foreground",
            )}
          >
            {value}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <FaqList items={visible} />
      </div>
    </div>
  );
}
