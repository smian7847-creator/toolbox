"use client";

import { useEffect, useState } from "react";
import { DEFAULT_CUSTOMIZATION, type QRCustomization } from "@/lib/qr/customization";
import { renderToCanvas } from "@/lib/qr/render";

interface Example {
  title: string;
  text: string;
  customization: QRCustomization;
}

/** Built-in logo used for the example: a white "heart" on a pink circle. */
const HEART_LOGO = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="50" fill="#e11d48"/><path d="M50 72 30 52a12 12 0 0 1 17-17l3 3 3-3a12 12 0 0 1 17 17Z" fill="#fff"/></svg>',
)}`;

const EXAMPLES: Example[] = [
  {
    title: "Add your logo",
    text: "Upload your own logo or pick an icon. The code is made more robust automatically.",
    customization: {
      ...DEFAULT_CUSTOMIZATION,
      foregroundColor: "#be185d",
      eyeFrameColor: "#831843",
      eyeBallColor: "#831843",
      bodyShape: "rounded",
      eyeFrameShape: "extra-rounded",
      eyeBallShape: "circle",
      errorCorrectionLevel: "Q",
      logo: { objectUrl: HEART_LOGO, sizeRatio: 0.24, hideBackgroundDots: true },
    },
  },
  {
    title: "Frame it",
    text: "A short call to action like \"Scan me\" tells people what to do with the code.",
    customization: {
      ...DEFAULT_CUSTOMIZATION,
      frame: { id: "bar-bottom", text: "SCAN ME", color: "#2563eb" },
      foregroundColor: "#1e3a8a",
      bodyShape: "small-squares",
      eyeFrameShape: "rounded",
      eyeBallShape: "rounded",
    },
  },
  {
    title: "Gradients, colors and shapes",
    text: "Twelve body shapes, nine eye frames, nine eye balls and gradient colors.",
    customization: {
      ...DEFAULT_CUSTOMIZATION,
      foregroundColor: "#047857",
      gradient: { type: "linear", color2: "#1d4ed8", rotation: 45 },
      bodyShape: "dots",
      eyeFrameShape: "leaf",
      eyeBallShape: "leaf",
      frame: { id: "pill", text: "OUR MENU", color: "#047857" },
    },
  },
];

export function DesignShowcase() {
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      EXAMPLES.map(async (example) =>
        (await renderToCanvas("https://example.com", example.customization, 360)).toDataURL("image/png"),
      ),
    )
      .then((urls) => {
        if (!cancelled) setImages(urls);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mt-10 grid gap-8 md:grid-cols-3">
      {EXAMPLES.map((example, index) => (
        <div key={example.title} className="text-center">
          <div className="mx-auto flex aspect-square w-full max-w-[220px] items-center justify-center rounded-xl bg-subtle p-6">
            {images[index] ? (
              // eslint-disable-next-line @next/next/no-img-element -- generated in the browser
              <img src={images[index]} alt={`Example: ${example.title}`} className="max-h-full max-w-full" />
            ) : (
              <span className="size-full animate-pulse rounded-lg bg-muted" />
            )}
          </div>
          <h3 className="mt-5 text-lg font-semibold text-foreground">{example.title}</h3>
          <p className="mx-auto mt-1.5 max-w-xs text-soft">{example.text}</p>
        </div>
      ))}
    </div>
  );
}
