"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "cn";
import { QRTypeSelector } from "./qr-type-selector";
import { QRCodeForm } from "./qr-code-form";
import { QRPreview } from "./qr-preview";
import { CustomizationPanel } from "./customization-panel";
import { buildPayload } from "@/lib/qr/build-payload";
import { toContentInput } from "@/lib/qr/to-content-input";
import { DEFAULT_QR_FORM_STATE } from "@/lib/qr/form-state";
import { DEFAULT_CUSTOMIZATION } from "@/lib/qr/customization";
import { DEFAULT_QR_TYPE, isQRType } from "@/constants/qr-types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

/**
 * The generator card: content and design on the left, a gray panel with
 * the preview and downloads on the right. Everything runs in the browser.
 * There is no backend request and nothing is stored.
 *
 * On phones the preview panel sits between content and design, so people
 * see their code right after typing.
 */
export function QRCreator({ className }: { className?: string }) {
  const searchParams = useSearchParams();
  const requestedType = searchParams.get("type");
  const type = isQRType(requestedType) ? requestedType : DEFAULT_QR_TYPE;

  const [formState, setFormState] = useState(DEFAULT_QR_FORM_STATE);
  const [customization, setCustomization] = useState(DEFAULT_CUSTOMIZATION);
  const [touchedType, setTouchedType] = useState<string | null>(null);

  const payloadResult = useMemo(() => buildPayload(toContentInput(type, formState)), [type, formState]);

  // Avoid regenerating the QR on every keystroke for longer content.
  const debouncedPayloadResult = useDebouncedValue(payloadResult, 200);

  const payload = debouncedPayloadResult.ok ? debouncedPayloadResult.payload : null;
  // Only show a validation error once the visitor has typed something for
  // this type. An empty form shouldn't open with a red error.
  const contentError =
    touchedType === type && !debouncedPayloadResult.ok ? debouncedPayloadResult.error : null;

  return (
    <div
      className={cn(
        "grid rounded-xl border-2 border-input/70 bg-card shadow-sm lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_1fr]",
        className,
      )}
    >
      <section aria-labelledby="generator-content" className="p-5 sm:p-6 lg:col-start-1 lg:row-start-1 lg:pb-3">
        <h2 id="generator-content" className="mb-4 text-lg font-semibold text-foreground">
          Set QR code content
        </h2>
        <QRTypeSelector value={type} />
        <div className="mt-4">
          <QRCodeForm
            type={type}
            state={formState}
            onChange={(next) => {
              setFormState(next);
              setTouchedType(type);
            }}
          />
          {contentError && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {contentError}
            </p>
          )}
        </div>
      </section>

      <div className="border-y border-border bg-subtle lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-r-[10px] lg:border-y-0 lg:border-l">
        <div className="lg:sticky lg:top-4">
          <QRPreview payload={payload} customization={customization} type={type} />
        </div>
      </div>

      <section aria-labelledby="generator-design" className="p-5 sm:p-6 lg:col-start-1 lg:row-start-2 lg:pt-3">
        <h2 id="generator-design" className="mb-4 text-lg font-semibold text-foreground">
          Design your QR code
        </h2>
        <CustomizationPanel value={customization} onChange={setCustomization} />
      </section>
    </div>
  );
}
