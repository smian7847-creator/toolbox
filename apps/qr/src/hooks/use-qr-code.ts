"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { QRCustomization } from "@/lib/qr/customization";
import { QrCapacityError, renderPngBlob, renderSvgString, renderToCanvas, saveBlob } from "@/lib/qr/render";

/** Rendered at 2x the displayed size and scaled down with CSS so it stays crisp on retina screens. */
const PREVIEW_WIDTH = 560;
const COPY_WIDTH = 1024;

interface UseQrCodeArgs {
  /** The exact string to encode, or `null` when there's nothing valid to render yet. */
  payload: string | null;
  customization: QRCustomization;
}

interface UseQrCodeResult {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  error: string | null;
  isReady: boolean;
  /** `width` is the width of the whole downloaded image in px, frame included. */
  download: (extension: "png" | "svg", filename: string, width: number) => Promise<void>;
  copyPngToClipboard: () => Promise<boolean>;
  canCopyToClipboard: boolean;
}

/**
 * Keeps the preview canvas in sync with the payload and customization, and
 * exposes downloads that go through the exact same renderer.
 */
export function useQrCode({ payload, customization }: UseQrCodeArgs): UseQrCodeResult {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderId = useRef(0);
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [canCopyToClipboard, setCanCopyToClipboard] = useState(false);

  useEffect(() => {
    // Feature detection against `window`/`navigator`, unavailable during
    // the server render, so this can't be a lazy `useState` initializer.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanCopyToClipboard(typeof window.ClipboardItem !== "undefined" && Boolean(navigator.clipboard?.write));
  }, []);

  useEffect(() => {
    const id = ++renderId.current;

    async function render() {
      if (!payload || !canvasRef.current) {
        setIsReady(false);
        setError(null);
        return;
      }
      // Draw off-screen first so a slow render never leaves a half-drawn preview.
      try {
        const next = await renderToCanvas(payload, customization, PREVIEW_WIDTH);
        if (id !== renderId.current || !canvasRef.current) return;
        const target = canvasRef.current;
        target.width = next.width;
        target.height = next.height;
        target.getContext("2d")?.drawImage(next, 0, 0);
        setError(null);
        setIsReady(true);
      } catch (cause) {
        if (id !== renderId.current) return;
        setIsReady(false);
        setError(cause instanceof QrCapacityError ? cause.message : "Couldn't draw this QR code.");
      }
    }

    void render();
  }, [payload, customization]);

  const download = useCallback(
    async (extension: "png" | "svg", filename: string, width: number) => {
      if (!payload || !isReady) return;
      if (extension === "svg") {
        const markup = await renderSvgString(payload, customization, width);
        saveBlob(new Blob([markup], { type: "image/svg+xml" }), `${filename}.svg`);
      } else {
        saveBlob(await renderPngBlob(payload, customization, width), `${filename}.png`);
      }
    },
    [payload, customization, isReady],
  );

  const copyPngToClipboard = useCallback(async (): Promise<boolean> => {
    if (!payload || !isReady || !canCopyToClipboard) return false;
    try {
      const blob = await renderPngBlob(payload, customization, COPY_WIDTH);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      return true;
    } catch {
      return false;
    }
  }, [payload, customization, isReady, canCopyToClipboard]);

  return { canvasRef, error, isReady, download, copyPngToClipboard, canCopyToClipboard };
}
