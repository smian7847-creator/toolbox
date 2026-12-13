import { describe, expect, it } from "vitest";
import {
  clampLogoSizeRatio,
  resolveErrorCorrectionLevel,
  MAX_LOGO_SIZE_RATIO,
  MIN_LOGO_SIZE_RATIO,
  MIN_ERROR_CORRECTION_WITH_LOGO,
} from "@/lib/qr/logo-safety";

describe("resolveErrorCorrectionLevel", () => {
  it("leaves the requested level untouched when there is no logo", () => {
    expect(resolveErrorCorrectionLevel("L", false)).toBe("L");
    expect(resolveErrorCorrectionLevel("M", false)).toBe("M");
  });

  it.each(["L", "M"] as const)(
    "upgrades %s to the minimum safe level once a logo is present",
    (requested) => {
      expect(resolveErrorCorrectionLevel(requested, true)).toBe(MIN_ERROR_CORRECTION_WITH_LOGO);
    },
  );

  it.each(["Q", "H"] as const)(
    "leaves %s untouched with a logo present (already at or above the minimum)",
    (requested) => {
      expect(resolveErrorCorrectionLevel(requested, true)).toBe(requested);
    },
  );
});

describe("clampLogoSizeRatio", () => {
  it("clamps a ratio above the maximum", () => {
    expect(clampLogoSizeRatio(0.9)).toBe(MAX_LOGO_SIZE_RATIO);
  });

  it("clamps a ratio below the minimum", () => {
    expect(clampLogoSizeRatio(0.01)).toBe(MIN_LOGO_SIZE_RATIO);
  });

  it("passes through an in-range value unchanged", () => {
    expect(clampLogoSizeRatio(0.2)).toBe(0.2);
  });

  it("falls back to a safe default for a non-finite input", () => {
    expect(clampLogoSizeRatio(Number.NaN)).toBeGreaterThanOrEqual(MIN_LOGO_SIZE_RATIO);
    expect(clampLogoSizeRatio(Number.NaN)).toBeLessThanOrEqual(MAX_LOGO_SIZE_RATIO);
  });
});
