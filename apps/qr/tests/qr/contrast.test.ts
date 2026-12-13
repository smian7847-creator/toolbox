import { describe, expect, it } from "vitest";
import { checkScanContrast, contrastRatio } from "@/lib/qr/contrast";

describe("contrastRatio", () => {
  it("is 21:1 for black on white and 1:1 for identical colors", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
    expect(contrastRatio("#abc", "#aabbcc")).toBeCloseTo(1, 5);
  });

  it("returns null for unparseable colors", () => {
    expect(contrastRatio("red", "#fff")).toBeNull();
  });
});

describe("checkScanContrast", () => {
  it("accepts a dark code on a light background", () => {
    expect(checkScanContrast("#0f2a33", "#ffffff").level).toBe("good");
  });

  it("rejects low contrast outright", () => {
    expect(checkScanContrast("#cccccc", "#ffffff").level).toBe("bad");
  });

  it("warns about inverted codes even at high contrast", () => {
    expect(checkScanContrast("#ffffff", "#000000").level).toBe("warn");
  });
});
