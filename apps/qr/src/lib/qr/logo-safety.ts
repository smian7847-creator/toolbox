import type { ErrorCorrectionLevel } from "./customization";

const LEVEL_ORDER: readonly ErrorCorrectionLevel[] = ["L", "M", "Q", "H"];

/** Minimum error correction level required whenever a logo is present. */
export const MIN_ERROR_CORRECTION_WITH_LOGO: ErrorCorrectionLevel = "Q";

export const MIN_LOGO_SIZE_RATIO = 0.1;
export const MAX_LOGO_SIZE_RATIO = 0.3;
export const DEFAULT_LOGO_SIZE_RATIO = 0.2;

/**
 * A logo covering too much of the QR, combined with too little error
 * correction, produces a code that looks fine but doesn't reliably scan.
 * Rather than trust whatever a slider/select allowed, every value that
 * reaches the renderer is clamped/upgraded here first.
 */
export function resolveErrorCorrectionLevel(
  requested: ErrorCorrectionLevel,
  hasLogo: boolean,
): ErrorCorrectionLevel {
  if (!hasLogo) return requested;
  return LEVEL_ORDER.indexOf(requested) < LEVEL_ORDER.indexOf(MIN_ERROR_CORRECTION_WITH_LOGO)
    ? MIN_ERROR_CORRECTION_WITH_LOGO
    : requested;
}

export function clampLogoSizeRatio(ratio: number): number {
  if (!Number.isFinite(ratio)) return DEFAULT_LOGO_SIZE_RATIO;
  return Math.min(MAX_LOGO_SIZE_RATIO, Math.max(MIN_LOGO_SIZE_RATIO, ratio));
}
