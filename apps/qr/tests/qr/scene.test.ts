import { describe, expect, it } from "vitest";
import { buildScene, linearGradientPoints, QrCapacityError } from "@/lib/qr/scene";
import { DEFAULT_CUSTOMIZATION, type QRCustomization } from "@/lib/qr/customization";

const URL = "https://example.com/menu";

function scene(overrides: Partial<QRCustomization> = {}) {
  return buildScene(URL, { ...DEFAULT_CUSTOMIZATION, ...overrides }, 280);
}

describe("buildScene", () => {
  it("produces body, eye frame and eye ball layers inside the requested size", () => {
    const s = scene();
    expect(s.size).toBe(280);
    expect(s.layers).toHaveLength(3);
    for (const layer of s.layers) expect(layer.d.length).toBeGreaterThan(0);
    expect(s.area.x).toBeGreaterThan(0);
    expect(s.area.x + s.area.size).toBeLessThanOrEqual(280.001);
  });

  it("throws a capacity error instead of a cryptic library error when content doesn't fit", () => {
    expect(() => buildScene("x".repeat(3000), { ...DEFAULT_CUSTOMIZATION, errorCorrectionLevel: "H" }, 280)).toThrow(
      QrCapacityError,
    );
  });

  it("clears the modules behind a logo only when asked to", () => {
    const logo = { objectUrl: "data:image/png;base64,AAAA", sizeRatio: 0.25, hideBackgroundDots: true };
    const cleared = scene({ logo });
    const covered = scene({ logo: { ...logo, hideBackgroundDots: false } });
    expect(cleared.logo).not.toBeNull();
    expect(cleared.layers[0].d.length).toBeLessThan(covered.layers[0].d.length);
  });

  it("uses no background for transparent codes", () => {
    expect(scene({ transparentBackground: true }).background).toBeNull();
    expect(scene().background).toBe("#ffffff");
  });

  it("applies a gradient to the eyes unless custom eye colors are set", () => {
    const gradient = { type: "linear" as const, color2: "#1d4ed8", rotation: 45 };
    expect(scene({ gradient }).layers[1].fill.kind).toBe("linear");
    expect(scene({ gradient, eyeFrameColor: "#000000" }).layers[1].fill).toEqual({ kind: "solid", color: "#000000" });
  });

  it("encodes non-ASCII text as UTF-8", () => {
    const high = { ...DEFAULT_CUSTOMIZATION, errorCorrectionLevel: "H" as const };
    // Version 1 at level H holds 7 bytes. 7 ASCII characters fit; 7 accented
    // characters are 14 bytes in UTF-8 and need the next version. A
    // byte-truncating encoder would wrongly squeeze them into version 1.
    expect(buildScene("abcdefg", high, 280).moduleCount).toBe(21);
    expect(buildScene("ééééééé", high, 280).moduleCount).toBeGreaterThan(21);
  });
});

describe("linearGradientPoints", () => {
  it("runs left to right at 0 degrees across the whole area", () => {
    const p = linearGradientPoints({ x: 10, y: 10, size: 100 }, 0);
    expect(p.x1).toBeCloseTo(10);
    expect(p.x2).toBeCloseTo(110);
    expect(p.y1).toBeCloseTo(60);
    expect(p.y2).toBeCloseTo(60);
  });
});
