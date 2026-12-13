/**
 * Logo QR is a client-only feature: the file never leaves the browser
 * (no upload, no persistence). SVG is
 * intentionally not supported — sanitizing arbitrary SVG safely is real
 * work we haven't done, so we reject it outright rather than inject it.
 */
const ALLOWED_LOGO_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const MIN_LOGO_DIMENSION = 16;
/** Larger images are downscaled to fit rather than rejected — nothing gains from more pixels at logo size. */
const MAX_LOGO_DIMENSION = 4096;

export interface LogoValidationSuccess {
  ok: true;
  objectUrl: string;
  width: number;
  height: number;
  /** The file to actually use going forward — the original, or a downscaled copy when the source exceeded MAX_LOGO_DIMENSION. */
  file: File;
}

export interface LogoValidationFailure {
  ok: false;
  error: string;
}

export type LogoValidationResult = LogoValidationSuccess | LogoValidationFailure;

function loadImage(objectUrl: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = objectUrl;
  });
}

/** Downscales `image` to fit within `maxDimension`x`maxDimension`, preserving aspect ratio, re-encoded as `mimeType`. */
async function downscaleImage(
  image: HTMLImageElement,
  mimeType: string,
  filename: string,
  maxDimension: number,
): Promise<{ file: File; width: number; height: number } | null> {
  const scale = Math.min(maxDimension / image.naturalWidth, maxDimension / image.naturalHeight);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, width, height);

  // Quality is ignored by PNG's lossless encoder and only applies to JPEG/WebP.
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mimeType, 0.92));
  if (!blob) return null;

  return { file: new File([blob], filename, { type: mimeType }), width, height };
}

/**
 * Validates MIME type, size, and — by actually attempting to decode it —
 * that the file is a real, undamaged image. A `.png` extension on a
 * non-image file (or a corrupted one) fails here, since we never trust the
 * filename alone. An image past MAX_LOGO_DIMENSION is downscaled to fit
 * rather than rejected — the returned `file` is what the caller should
 * actually preview from that point on.
 */
export async function validateLogoFile(file: File): Promise<LogoValidationResult> {
  if (!ALLOWED_LOGO_MIME_TYPES.has(file.type)) {
    return { ok: false, error: "Logo must be a PNG, JPEG, or WebP image." };
  }

  if (file.size === 0) {
    return { ok: false, error: "That file is empty." };
  }

  if (file.size > MAX_LOGO_BYTES) {
    return { ok: false, error: `Logo must be smaller than ${MAX_LOGO_BYTES / (1024 * 1024)} MB.` };
  }

  const objectUrl = URL.createObjectURL(file);
  const image = await loadImage(objectUrl);

  if (!image || image.naturalWidth < MIN_LOGO_DIMENSION || image.naturalHeight < MIN_LOGO_DIMENSION) {
    URL.revokeObjectURL(objectUrl);
    return { ok: false, error: "That file couldn't be read as a valid image." };
  }

  if (image.naturalWidth > MAX_LOGO_DIMENSION || image.naturalHeight > MAX_LOGO_DIMENSION) {
    const resized = await downscaleImage(image, file.type, file.name, MAX_LOGO_DIMENSION);
    URL.revokeObjectURL(objectUrl);
    if (!resized) {
      return { ok: false, error: "That image is too large to resize automatically. Please try a smaller file." };
    }
    return {
      ok: true,
      objectUrl: URL.createObjectURL(resized.file),
      width: resized.width,
      height: resized.height,
      file: resized.file,
    };
  }

  return { ok: true, objectUrl, width: image.naturalWidth, height: image.naturalHeight, file };
}
