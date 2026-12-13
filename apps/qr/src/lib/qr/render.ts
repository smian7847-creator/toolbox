import type { QRCustomization } from "./customization";
import { drawFrame, frameLayout, frameSvg, frameWidthRatio } from "./frames";
import { buildScene, linearGradientPoints, radialGradientCircle, type Fill, type Scene } from "./scene";

export { QrCapacityError } from "./scene";

/**
 * The single rendering path for previews, template thumbnails and downloads,
 * so what people see is exactly what they download. Browser only.
 */

/** QR size that makes the whole framed image `width` px wide. */
export function qrSizeForWidth(customization: QRCustomization, width: number): number {
  return Math.max(64, Math.round(width / frameWidthRatio(customization.frame)));
}

function frameBackground(customization: QRCustomization): string {
  return customization.transparentBackground ? "transparent" : customization.backgroundColor;
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  let pending = imageCache.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Couldn't load the logo image."));
      image.src = src;
    });
    imageCache.set(src, pending);
  }
  return pending;
}

function canvasFill(ctx: CanvasRenderingContext2D, fill: Fill, area: Scene["area"]): string | CanvasGradient {
  if (fill.kind === "solid") return fill.color;
  let gradient: CanvasGradient;
  if (fill.kind === "linear") {
    const { x1, y1, x2, y2 } = linearGradientPoints(area, fill.rotation);
    gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  } else {
    const { cx, cy, r } = radialGradientCircle(area);
    gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  }
  gradient.addColorStop(0, fill.from);
  gradient.addColorStop(1, fill.to);
  return gradient;
}

/** "Contain" placement of an image inside a square box. */
function containedRect(image: HTMLImageElement, box: { x: number; y: number; size: number }) {
  const w = image.naturalWidth || box.size;
  const h = image.naturalHeight || box.size;
  const scale = Math.min(box.size / w, box.size / h);
  return { x: box.x + (box.size - w * scale) / 2, y: box.y + (box.size - h * scale) / 2, w: w * scale, h: h * scale };
}

async function drawScene(ctx: CanvasRenderingContext2D, scene: Scene) {
  ctx.clearRect(0, 0, scene.size, scene.size);
  if (scene.background) {
    ctx.fillStyle = scene.background;
    ctx.fillRect(0, 0, scene.size, scene.size);
  }
  for (const layer of scene.layers) {
    if (!layer.d) continue;
    ctx.fillStyle = canvasFill(ctx, layer.fill, scene.area);
    ctx.fill(new Path2D(layer.d), layer.rule);
  }
  if (scene.logo) {
    const image = await loadImage(scene.logo.href);
    const rect = containedRect(image, scene.logo);
    ctx.drawImage(image, rect.x, rect.y, rect.w, rect.h);
  }
}

async function renderQrCanvas(payload: string, customization: QRCustomization, qrSize: number) {
  const scene = buildScene(payload, customization, qrSize);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(qrSize);
  canvas.height = Math.round(qrSize);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas isn't supported in this browser.");
  await drawScene(ctx, scene);
  return canvas;
}

/**
 * Draws the framed code into `canvas` (created if omitted) at the given
 * total width, and returns the canvas.
 */
export async function renderToCanvas(
  payload: string,
  customization: QRCustomization,
  width: number,
  canvas: HTMLCanvasElement = document.createElement("canvas"),
): Promise<HTMLCanvasElement> {
  const qrSize = qrSizeForWidth(customization, width);
  const qrCanvas = await renderQrCanvas(payload, customization, qrSize);
  const layout = frameLayout(customization.frame, qrSize, frameBackground(customization));
  canvas.width = Math.round(layout.width);
  canvas.height = Math.round(layout.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas isn't supported in this browser.");
  drawFrame(ctx, layout, qrCanvas);
  return canvas;
}

export async function renderPngBlob(payload: string, customization: QRCustomization, width: number): Promise<Blob> {
  const canvas = await renderToCanvas(payload, customization, width);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Couldn't create the PNG.");
  return blob;
}

function escapeAttr(value: string): string {
  return value.replace(/[<>&"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

function svgFill(fill: Fill, id: string, area: Scene["area"]): { defs: string; paint: string } {
  if (fill.kind === "solid") return { defs: "", paint: fill.color };
  const stops = `<stop offset="0" stop-color="${fill.from}"/><stop offset="1" stop-color="${fill.to}"/>`;
  if (fill.kind === "linear") {
    const { x1, y1, x2, y2 } = linearGradientPoints(area, fill.rotation);
    return {
      defs: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops}</linearGradient>`,
      paint: `url(#${id})`,
    };
  }
  const { cx, cy, r } = radialGradientCircle(area);
  return {
    defs: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops}</radialGradient>`,
    paint: `url(#${id})`,
  };
}

/** Logos are embedded as data URLs so the SVG is self-contained. */
async function toDataUrl(src: string): Promise<string> {
  if (src.startsWith("data:")) return src;
  const blob = await (await fetch(src)).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Couldn't read the logo image."));
    reader.readAsDataURL(blob);
  });
}

async function sceneToSvg(scene: Scene): Promise<string> {
  const defs: string[] = [];
  const parts: string[] = [];
  if (scene.background) {
    parts.push(`<rect width="${scene.size}" height="${scene.size}" fill="${scene.background}"/>`);
  }
  scene.layers.forEach((layer, index) => {
    if (!layer.d) return;
    const { defs: def, paint } = svgFill(layer.fill, `qr-fill-${index}`, scene.area);
    if (def) defs.push(def);
    parts.push(`<path d="${layer.d}" fill="${paint}" fill-rule="${layer.rule}"/>`);
  });
  if (scene.logo) {
    const href = escapeAttr(await toDataUrl(scene.logo.href));
    const { x, y, size } = scene.logo;
    parts.push(
      `<image href="${href}" xlink:href="${href}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet"/>`,
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${scene.size}" height="${scene.size}" viewBox="0 0 ${scene.size} ${scene.size}">${defs.length ? `<defs>${defs.join("")}</defs>` : ""}${parts.join("")}</svg>`;
}

export async function renderSvgString(payload: string, customization: QRCustomization, width: number): Promise<string> {
  const qrSize = qrSizeForWidth(customization, width);
  const scene = buildScene(payload, customization, qrSize);
  const markup = await sceneToSvg(scene);
  const layout = frameLayout(customization.frame, qrSize, frameBackground(customization));
  return frameSvg(layout, markup, qrSize);
}

export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
