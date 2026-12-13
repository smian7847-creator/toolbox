import type { QRFrame } from "./customization";
import { relativeLuminance } from "./contrast";

/**
 * "Scan me" frames around the code. Geometry is computed once, in units of
 * the QR's own size, and then drawn by two renderers (canvas for PNG and the
 * preview, markup for SVG), so both formats always come out identical.
 */

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

export interface FrameLayout {
  width: number;
  height: number;
  /** Where the QR image (including its own background and margin) goes. */
  qr: { x: number; y: number; size: number };
  /** Page color behind everything ("transparent" allowed). */
  background: string;
  /**
   * Solid color painted behind the code itself inside label frames, so a
   * transparent code never sits directly on the dark frame color.
   */
  qrBackground: string;
  /** Filled shape behind the QR (label frames). */
  fill?: Rect & { color: string };
  /** Stroked outline around the QR. */
  stroke?: Rect & { color: string; width: number };
  /** Filled pill behind the caption. */
  pill?: Rect & { color: string };
  caption?: { text: string; x: number; y: number; size: number; color: string };
}

export const CAPTION_FONT =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const CAPTION_WEIGHT = 700;

function textOn(color: string): string {
  const luminance = relativeLuminance(color);
  return luminance != null && luminance > 0.45 ? "#111827" : "#ffffff";
}

/**
 * Picks a font size that fits `maxWidth`. A rough per-character width keeps
 * canvas and SVG in agreement without measuring text (SVG can't).
 */
function fitFontSize(text: string, preferred: number, maxWidth: number): number {
  const estimatedWidth = text.length * preferred * 0.62;
  return estimatedWidth > maxWidth ? (preferred * maxWidth) / estimatedWidth : preferred;
}

export function frameLayout(frame: QRFrame, qrSize: number, background: string): FrameLayout {
  const u = qrSize / 100;
  const text = frame.text.trim();
  const qrBackground = background === "transparent" ? "#ffffff" : background;

  switch (frame.id) {
    case "bar-bottom":
    case "bar-top": {
      const pad = 5 * u;
      const bar = 19 * u;
      const width = qrSize + 2 * pad;
      const height = qrSize + 2 * pad + bar;
      const top = frame.id === "bar-top";
      return {
        width,
        height,
        background,
        qrBackground,
        qr: { x: pad, y: top ? pad + bar : pad, size: qrSize },
        fill: { x: 0, y: 0, w: width, h: height, r: 5 * u, color: frame.color },
        caption: text
          ? {
              text,
              x: width / 2,
              y: top ? (pad + bar) / 2 + pad / 2 : pad + qrSize + (pad + bar) / 2 - pad / 2,
              size: fitFontSize(text, 10 * u, width - 8 * u),
              color: textOn(frame.color),
            }
          : undefined,
      };
    }
    case "outline": {
      const pad = 7 * u;
      const strokeWidth = 2.6 * u;
      const below = text ? 17 * u : 0;
      const width = qrSize + 2 * pad;
      const height = qrSize + 2 * pad + below;
      return {
        width,
        height,
        background,
        qrBackground,
        qr: { x: pad, y: pad, size: qrSize },
        stroke: {
          x: strokeWidth / 2 + 1.5 * u,
          y: strokeWidth / 2 + 1.5 * u,
          w: width - strokeWidth - 3 * u,
          h: qrSize + 2 * pad - strokeWidth - 3 * u,
          r: 7 * u,
          color: frame.color,
          width: strokeWidth,
        },
        caption: text
          ? {
              text,
              x: width / 2,
              y: qrSize + 2 * pad + below / 2 - 1.5 * u,
              size: fitFontSize(text, 10 * u, width - 8 * u),
              color: frame.color,
            }
          : undefined,
      };
    }
    case "pill": {
      const pad = 5 * u;
      const pillHeight = 15 * u;
      const gap = 3 * u;
      const width = qrSize + 2 * pad;
      const height = text ? pad + qrSize + gap + pillHeight + pad : qrSize + 2 * pad;
      const size = fitFontSize(text, 8.5 * u, width - 16 * u);
      const pillWidth = Math.min(width - 4 * u, text.length * size * 0.62 + 12 * u);
      const pillY = pad + qrSize + gap;
      return {
        width,
        height,
        background,
        qrBackground,
        qr: { x: pad, y: pad, size: qrSize },
        pill: text
          ? { x: (width - pillWidth) / 2, y: pillY, w: pillWidth, h: pillHeight, r: pillHeight / 2, color: frame.color }
          : undefined,
        caption: text
          ? { text, x: width / 2, y: pillY + pillHeight / 2, size, color: textOn(frame.color) }
          : undefined,
      };
    }
    default:
      return { width: qrSize, height: qrSize, background, qrBackground, qr: { x: 0, y: 0, size: qrSize } };
  }
}

/** Ratio of total image width to QR size for a frame, used to size downloads by final width. */
export function frameWidthRatio(frame: QRFrame): number {
  const layout = frameLayout(frame, 100, "#fff");
  return layout.width / 100;
}

function roundRectPath(ctx: CanvasRenderingContext2D, rect: Rect) {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, rect.r);
}

export function drawFrame(ctx: CanvasRenderingContext2D, layout: FrameLayout, qrImage: CanvasImageSource) {
  ctx.clearRect(0, 0, layout.width, layout.height);
  ctx.fillStyle = layout.background;
  if (layout.fill) {
    // Label frames are a single colored card; nothing should show outside its rounded corners.
    ctx.fillStyle = layout.fill.color;
    roundRectPath(ctx, layout.fill);
    ctx.fill();
  } else {
    ctx.fillRect(0, 0, layout.width, layout.height);
  }

  if (layout.stroke) {
    ctx.strokeStyle = layout.stroke.color;
    ctx.lineWidth = layout.stroke.width;
    roundRectPath(ctx, layout.stroke);
    ctx.stroke();
  }

  if (layout.fill) {
    ctx.fillStyle = layout.qrBackground;
    ctx.fillRect(layout.qr.x, layout.qr.y, layout.qr.size, layout.qr.size);
  }
  ctx.drawImage(qrImage, layout.qr.x, layout.qr.y, layout.qr.size, layout.qr.size);

  if (layout.pill) {
    ctx.fillStyle = layout.pill.color;
    roundRectPath(ctx, layout.pill);
    ctx.fill();
  }

  if (layout.caption) {
    const { text, x, y, size, color } = layout.caption;
    ctx.fillStyle = color;
    ctx.font = `${CAPTION_WEIGHT} ${size}px ${CAPTION_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }
}

function escapeXml(value: string): string {
  return value.replace(/[<>&"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

function svgRect(rect: Rect, attrs: string): string {
  return `<rect x="${rect.x}" y="${rect.y}" width="${rect.w}" height="${rect.h}" rx="${rect.r}" ${attrs}/>`;
}

/** Wraps the QR's own SVG markup (from render.ts) in the frame. */
export function frameSvg(layout: FrameLayout, qrSvgMarkup: string, qrNativeSize: number): string {
  const doc = new DOMParser().parseFromString(qrSvgMarkup, "image/svg+xml");
  const inner = doc.documentElement;
  inner.setAttribute("x", String(layout.qr.x));
  inner.setAttribute("y", String(layout.qr.y));
  inner.setAttribute("width", String(layout.qr.size));
  inner.setAttribute("height", String(layout.qr.size));
  inner.setAttribute("viewBox", `0 0 ${qrNativeSize} ${qrNativeSize}`);
  const qrMarkup = new XMLSerializer().serializeToString(inner);

  const parts: string[] = [];
  if (layout.fill) {
    parts.push(svgRect(layout.fill, `fill="${layout.fill.color}"`));
  } else {
    parts.push(`<rect width="${layout.width}" height="${layout.height}" fill="${layout.background}"/>`);
  }
  if (layout.stroke) {
    parts.push(svgRect(layout.stroke, `fill="none" stroke="${layout.stroke.color}" stroke-width="${layout.stroke.width}"`));
  }
  if (layout.fill) {
    const { x, y, size } = layout.qr;
    parts.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${layout.qrBackground}"/>`);
  }
  parts.push(qrMarkup);
  if (layout.pill) {
    parts.push(svgRect(layout.pill, `fill="${layout.pill.color}"`));
  }
  if (layout.caption) {
    const { text, x, y, size, color } = layout.caption;
    parts.push(
      `<text x="${x}" y="${y}" fill="${color}" font-family="${escapeXml(CAPTION_FONT)}" font-size="${size}" font-weight="${CAPTION_WEIGHT}" text-anchor="middle" dominant-baseline="central">${escapeXml(text)}</text>`,
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}">${parts.join("")}</svg>`;
}
