/**
 * Scan-readability checks for a chosen color pair. Scanners need a clear
 * luminance difference between modules and background, and many (older
 * phone cameras especially) fail on "inverted" codes with light modules on
 * a dark background.
 */

function parseHex(hex: string): [number, number, number] | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  let value = match[1];
  if (value.length === 3) {
    value = value
      .split("")
      .map((char) => char + char)
      .join("");
  }
  const int = Number.parseInt(value, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function relativeLuminance(hex: string): number | null {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colors, 1 to 21. */
export function contrastRatio(a: string, b: string): number | null {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  if (la == null || lb == null) return null;
  const [light, dark] = la > lb ? [la, lb] : [lb, la];
  return (light + 0.05) / (dark + 0.05);
}

export type ContrastVerdict =
  | { level: "good" }
  | { level: "warn" | "bad"; message: string };

/** Below 3:1 is unreliable; inverted codes are flagged even when contrast is high. */
export function checkScanContrast(foreground: string, background: string): ContrastVerdict {
  const ratio = contrastRatio(foreground, background);
  const fg = relativeLuminance(foreground);
  const bg = relativeLuminance(background);
  if (ratio == null || fg == null || bg == null) return { level: "good" };

  if (ratio < 3) {
    return {
      level: "bad",
      message: `Contrast is only ${ratio.toFixed(1)}:1, so many phones won't scan this. Use a darker code or a lighter background.`,
    };
  }
  if (fg > bg) {
    return {
      level: "warn",
      message: "Light code on a dark background is hard for some phones to read. Test it with a few before printing.",
    };
  }
  if (ratio < 4.5) {
    return {
      level: "warn",
      message: `Contrast is ${ratio.toFixed(1)}:1. It may scan, but 4.5:1 or more is safer for print.`,
    };
  }
  return { level: "good" };
}
