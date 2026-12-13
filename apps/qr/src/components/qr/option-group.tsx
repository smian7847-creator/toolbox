"use client";

import type { ReactNode } from "react";
import { cn } from "cn";

export interface Option<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface OptionGroupProps<T extends string> {
  /** Shared `name` for the underlying radio inputs. Must be unique on the page. */
  name: string;
  legend: string;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  /** "tiles": square icon-only buttons with the label kept for screen readers. */
  variant?: "pills" | "tiles";
  /** Hide the legend visually when a row heading already names the group. */
  hideLegend?: boolean;
  className?: string;
}

/**
 * A row of choices backed by real radio inputs, so arrow keys, form
 * semantics and screen-reader announcements work without extra code.
 */
export function OptionGroup<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  variant = "pills",
  hideLegend = false,
  className,
}: OptionGroupProps<T>) {
  const tiles = variant === "tiles";
  return (
    <fieldset className={className}>
      <legend className={hideLegend ? "sr-only" : "mb-2 text-sm font-medium text-foreground"}>{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer" title={tiles ? option.label : undefined}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card text-sm text-body transition-colors select-none",
                "hover:border-input",
                "peer-checked:border-primary peer-checked:bg-accent peer-checked:text-link peer-checked:shadow-[inset_0_0_0_1px_var(--primary)]",
                "peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40",
                tiles ? "size-10" : "h-9 px-3",
              )}
            >
              {option.icon}
              <span className={tiles ? "sr-only" : undefined}>{option.label}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
