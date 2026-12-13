"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { QR_TYPES } from "@/constants/qr-types";
import type { QRType } from "@/types/qr";

/**
 * Every code type, always visible. Nothing is tucked behind a menu.
 * The selected type lives in the URL (`?type=wifi`) so guide pages and the
 * footer can link straight to a pre-selected generator. `replace`, not
 * `push`: switching types shouldn't fill the back-button history.
 */
export function QRTypeSelector({ value }: { value: QRType }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function selectType(type: QRType) {
    const params = new URLSearchParams(searchParams);
    params.set("type", type);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <fieldset>
      <legend className="sr-only">QR code type</legend>
      <div className="grid grid-cols-3 gap-1.5 md:grid-cols-9">
        {QR_TYPES.map((qrType) => (
          <label key={qrType.value} className="cursor-pointer" title={qrType.description}>
            <input
              type="radio"
              name="qr-type"
              value={qrType.value}
              checked={value === qrType.value}
              onChange={() => selectType(qrType.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex h-11 items-center justify-center gap-1.5 rounded-lg border border-border text-[13px] text-body transition-colors select-none md:h-16 md:flex-col",
                "hover:border-input hover:text-foreground",
                "peer-checked:border-primary peer-checked:bg-accent peer-checked:font-medium peer-checked:text-link peer-checked:shadow-[inset_0_0_0_1px_var(--primary)]",
                "peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40",
              )}
            >
              <qrType.icon className="size-4 shrink-0 md:size-5" aria-hidden="true" />
              {qrType.shortLabel}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
