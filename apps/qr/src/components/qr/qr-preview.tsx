"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, CircleCheck, Copy, Download, QrCode } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useQrCode } from "@/hooks/use-qr-code";
import { SITE } from "@/config/site";
import type { QRCustomization } from "@/lib/qr/customization";
import type { QRType } from "@/types/qr";
import { trackPlatformEvent } from "@/lib/platform-events";

interface QRPreviewProps {
  payload: string | null;
  customization: QRCustomization;
  type: QRType;
}

const EXPORT_SIZES = [256, 512, 1024, 2048, 4096] as const;

function filenameFor(type: QRType): string {
  const date = new Date().toISOString().slice(0, 10);
  return `${SITE.name.toLowerCase()}-${type}-${date}`;
}

const PERKS = ["Never expires", "Unlimited scans", "No watermark"] as const;

export function QRPreview({ payload, customization, type }: QRPreviewProps) {
  const { canvasRef, error, isReady, download, copyPngToClipboard, canCopyToClipboard } = useQrCode({
    payload,
    customization,
  });
  const [copied, setCopied] = useState(false);
  const [size, setSize] = useState<number>(1024);
  const [busy, setBusy] = useState<"png" | "svg" | null>(null);

  async function handleDownload(extension: "png" | "svg") {
    setBusy(extension);
    try {
      await download(extension, filenameFor(type), size);
      trackPlatformEvent("qr", "qr_downloaded", { qr_type: type, format: extension, size_px: size });
    } catch {
      toast.error("Something went wrong creating the file. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function handleCopy() {
    const copiedOk = await copyPngToClipboard();
    if (copiedOk) {
      trackPlatformEvent("qr", "qr_copied", { qr_type: type });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("Copying images isn't supported in this browser.");
    }
  }

  const showPlaceholder = !payload;
  const showError = Boolean(payload && error);
  const showCode = Boolean(payload && !error);
  const canExport = showCode && isReady;

  return (
    <section aria-label="Preview and download" className="flex flex-col items-center gap-4 p-5 sm:p-6">
      <div className="flex w-full max-w-[240px] items-center justify-center">
        {showPlaceholder && (
          <div className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-input bg-card px-6 text-center">
            <QrCode className="size-8 text-faint" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">Enter your content to see your QR code</p>
          </div>
        )}
        {showError && (
          <p
            role="alert"
            className="flex aspect-square w-full items-center rounded-lg border border-destructive/30 bg-card px-5 text-center text-sm text-destructive"
          >
            {error}
          </p>
        )}
        <div
          role="img"
          aria-label={payload ? "Generated QR code" : undefined}
          className={cn("qr-pop w-full rounded-lg bg-plate p-3 shadow-sm ring-1 ring-border", !showCode && "hidden")}
        >
          <canvas ref={canvasRef} className="block h-auto w-full" />
        </div>
      </div>

      <div className="w-full space-y-3">
        <Button
          type="button"
          size="lg"
          className="h-12 w-full text-[17px]"
          disabled={!canExport || busy !== null}
          onClick={() => handleDownload("png")}
        >
          <Download className="size-5" aria-hidden="true" />
          {busy === "png" ? "Preparing…" : "Download PNG"}
        </Button>
        <div className="flex gap-2">
          <label className="sr-only" htmlFor="qr-export-size">
            Image size
          </label>
          <select
            id="qr-export-size"
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="h-10 flex-1 cursor-pointer rounded-lg border border-input bg-card px-3 text-sm text-body outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15"
          >
            {EXPORT_SIZES.map((option) => (
              <option key={option} value={option}>
                {option} × {option} px
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            className="h-10"
            disabled={!canExport || busy !== null}
            onClick={() => handleDownload("svg")}
          >
            {busy === "svg" ? "Preparing…" : "SVG"}
          </Button>
        </div>
        {canCopyToClipboard && (
          <button
            type="button"
            disabled={!canExport}
            onClick={handleCopy}
            className="mx-auto flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:text-link hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy image"}
          </button>
        )}
      </div>

      <ul className="flex w-full flex-wrap justify-center gap-x-4 gap-y-1 border-t border-border pt-4">
        {PERKS.map((perk) => (
          <li key={perk} className="flex items-center gap-1.5 text-[13px] text-soft">
            <CircleCheck className="size-3.5 text-brand-success" aria-hidden="true" />
            {perk}
          </li>
        ))}
      </ul>
    </section>
  );
}
