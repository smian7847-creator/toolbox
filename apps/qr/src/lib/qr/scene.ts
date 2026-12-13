import qrcode from "qrcode-generator";
import type { QRCustomization } from "./customization";
import { clampLogoSizeRatio, resolveErrorCorrectionLevel } from "./logo-safety";
import { bodyModule, concaveFillet, eyeBall, eyeFrame, type EyePosition } from "./shapes";

/**
 * Turns a payload and customization into a resolution-independent "scene":
 * a list of filled paths plus an optional logo, which `render.ts` draws to
 * canvas or serializes to SVG.
 */

// The library's default encoder only keeps the low byte of each character,
// which would corrupt any non-ASCII text (accented names in a contact card,
// for example). QR readers expect UTF-8.
qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];

export class QrCapacityError extends Error {
  constructor() {
    super(
      "This content is too long for the selected QR configuration. Try shortening the content, lowering the error correction level, or removing the logo.",
    );
  }
}

export type Fill =
  | { kind: "solid"; color: string }
  | { kind: "linear"; from: string; to: string; rotation: number }
  | { kind: "radial"; from: string; to: string };

export interface SceneLayer {
  d: string;
  fill: Fill;
  rule: "nonzero" | "evenodd";
}

export interface Scene {
  size: number;
  /** Modules per side (21 for the smallest QR version). */
  moduleCount: number;
  /** `null` for a transparent background. */
  background: string | null;
  /** The square that gradients are laid out across (the code itself, without margin). */
  area: { x: number; y: number; size: number };
  layers: SceneLayer[];
  logo: { href: string; x: number; y: number; size: number } | null;
}

function encode(payload: string, level: QRCustomization["errorCorrectionLevel"]) {
  try {
    // Type number 0 picks the smallest version that fits.
    const qr = qrcode(0, level);
    qr.addData(payload, "Byte");
    qr.make();
    return qr;
  } catch {
    throw new QrCapacityError();
  }
}

export function buildScene(payload: string, c: QRCustomization, size: number): Scene {
  const level = resolveErrorCorrectionLevel(c.errorCorrectionLevel, c.logo != null);
  const qr = encode(payload, level);
  const count = qr.getModuleCount();

  // The margin (quiet zone) is measured in modules, as in the QR standard,
  // so dense and sparse codes get the same breathing room.
  const m = size / (count + 2 * c.margin);
  const margin = c.margin * m;
  const at = (index: number) => margin + index * m;

  const isFinder = (row: number, col: number) =>
    (row < 7 && col < 7) || (row < 7 && col >= count - 7) || (row >= count - 7 && col < 7);

  // Modules hidden behind the logo, so it sits on a clean background.
  let logo: Scene["logo"] = null;
  let hidden: (row: number, col: number) => boolean = () => false;
  if (c.logo) {
    const ratio = clampLogoSizeRatio(c.logo.sizeRatio);
    const logoModules = count * ratio;
    const start = (count - logoModules) / 2;
    logo = { href: c.logo.objectUrl, x: at(start), y: at(start), size: logoModules * m };
    if (c.logo.hideBackgroundDots) {
      const pad = 0.5;
      hidden = (row, col) =>
        row + 1 > start - pad && row < start + logoModules + pad && col + 1 > start - pad && col < start + logoModules + pad;
    }
  }

  const dark = (row: number, col: number) =>
    row >= 0 && col >= 0 && row < count && col < count && qr.isDark(row, col) && !isFinder(row, col) && !hidden(row, col);

  // Everything except the three eyes, including the alignment patterns, is
  // drawn with the chosen body shape so the code reads as one design.
  let body = "";
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!dark(row, col)) continue;
      body += bodyModule(
        c.bodyShape,
        at(col),
        at(row),
        m,
        { top: dark(row - 1, col), right: dark(row, col + 1), bottom: dark(row + 1, col), left: dark(row, col - 1) },
        row,
        col,
      );
    }
  }

  if (c.bodyShape === "fluid") {
    // Fill the inside corners of L-shaped runs with smooth concave curves.
    const solid = dark;
    for (let row = 0; row <= count; row += 1) {
      for (let col = 0; col <= count; col += 1) {
        // Look at the 2x2 block whose shared corner point is (col, row).
        const tl = solid(row - 1, col - 1);
        const tr = solid(row - 1, col);
        const bl = solid(row, col - 1);
        const br = solid(row, col);
        const x = at(col);
        const y = at(row);
        const r = m / 2;
        // Only a true L (three dark cells around the point) gets a fillet;
        // two modules touching diagonally are never bridged.
        if (!br && tl && tr && bl) body += concaveFillet(x, y, r, "top-left");
        if (!bl && tl && tr && br) body += concaveFillet(x, y, r, "top-right");
        if (!tl && tr && bl && br) body += concaveFillet(x, y, r, "bottom-right");
        if (!tr && tl && bl && br) body += concaveFillet(x, y, r, "bottom-left");
      }
    }
  }

  const eyes: { row: number; col: number; position: EyePosition }[] = [
    { row: 0, col: 0, position: "top-left" },
    { row: 0, col: count - 7, position: "top-right" },
    { row: count - 7, col: 0, position: "bottom-left" },
  ];
  let frames = "";
  let balls = "";
  for (const eye of eyes) {
    frames += eyeFrame(c.eyeFrameShape, at(eye.col), at(eye.row), m, eye.position);
    balls += eyeBall(c.eyeBallShape, at(eye.col + 2), at(eye.row + 2), m, eye.position);
  }

  const patternFill: Fill = c.gradient
    ? c.gradient.type === "linear"
      ? { kind: "linear", from: c.foregroundColor, to: c.gradient.color2, rotation: c.gradient.rotation }
      : { kind: "radial", from: c.foregroundColor, to: c.gradient.color2 }
    : { kind: "solid", color: c.foregroundColor };

  return {
    size,
    moduleCount: count,
    background: c.transparentBackground ? null : c.backgroundColor,
    area: { x: margin, y: margin, size: count * m },
    layers: [
      { d: body, fill: patternFill, rule: "nonzero" },
      {
        d: frames,
        fill: c.eyeFrameColor ? { kind: "solid", color: c.eyeFrameColor } : patternFill,
        rule: c.eyeFrameShape === "dotted" ? "nonzero" : "evenodd",
      },
      { d: balls, fill: c.eyeBallColor ? { kind: "solid", color: c.eyeBallColor } : patternFill, rule: "nonzero" },
    ],
    logo,
  };
}

/** End points of a linear gradient at `rotation` degrees, spanning the whole square. */
export function linearGradientPoints(area: Scene["area"], rotation: number) {
  const rad = (rotation * Math.PI) / 180;
  const cx = area.x + area.size / 2;
  const cy = area.y + area.size / 2;
  const half = (area.size / 2) * (Math.abs(Math.cos(rad)) + Math.abs(Math.sin(rad)));
  return {
    x1: cx - Math.cos(rad) * half,
    y1: cy - Math.sin(rad) * half,
    x2: cx + Math.cos(rad) * half,
    y2: cy + Math.sin(rad) * half,
  };
}

export function radialGradientCircle(area: Scene["area"]) {
  return { cx: area.x + area.size / 2, cy: area.y + area.size / 2, r: (area.size / 2) * Math.SQRT2 };
}
