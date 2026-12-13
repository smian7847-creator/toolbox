import { afterEach, describe, expect, it, vi } from "vitest";
import { validateLogoFile } from "@/lib/qr/logo-validation";

class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 0;
  naturalHeight = 0;
  private _src = "";

  set src(value: string) {
    this._src = value;
    queueMicrotask(() => {
      if (value.includes("corrupt")) {
        this.onerror?.();
      } else if (value.includes("huge-dims")) {
        this.naturalWidth = 5000;
        this.naturalHeight = 4200;
        this.onload?.();
      } else {
        this.naturalWidth = 512;
        this.naturalHeight = 512;
        this.onload?.();
      }
    });
  }

  get src() {
    return this._src;
  }
}

function pngFile(name: string, sizeBytes: number): File {
  const bytes = new Uint8Array(sizeBytes);
  return new File([bytes], name, { type: "image/png" });
}

describe("validateLogoFile", () => {
  const originalImage = global.Image;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  afterEach(() => {
    global.Image = originalImage;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it("rejects an unsupported MIME type without attempting to decode it", async () => {
    const file = new File([new Uint8Array(10)], "logo.svg", { type: "image/svg+xml" });
    const result = await validateLogoFile(file);
    expect(result).toEqual({ ok: false, error: "Logo must be a PNG, JPEG, or WebP image." });
  });

  it("rejects an empty file", async () => {
    const file = new File([], "logo.png", { type: "image/png" });
    const result = await validateLogoFile(file);
    expect(result.ok).toBe(false);
  });

  it("rejects a file over the size limit", async () => {
    const file = pngFile("huge.png", 6 * 1024 * 1024);
    const result = await validateLogoFile(file);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/5 MB/);
  });

  it("accepts a well-formed, decodable image and returns an object URL + dimensions", async () => {
    global.Image = FakeImage as unknown as typeof Image;
    URL.createObjectURL = vi.fn().mockReturnValue("blob:fake-url");
    URL.revokeObjectURL = vi.fn();

    const file = pngFile("logo.png", 1024);
    const result = await validateLogoFile(file);

    expect(result).toEqual({ ok: true, objectUrl: "blob:fake-url", width: 512, height: 512, file });
  });

  it("attempts to downscale an image past MAX_LOGO_DIMENSION rather than flatly rejecting it", async () => {
    global.Image = FakeImage as unknown as typeof Image;
    URL.createObjectURL = vi.fn().mockReturnValue("blob:huge-dims-url");
    URL.revokeObjectURL = vi.fn();

    const file = pngFile("huge-dims.png", 1024);
    const result = await validateLogoFile(file);

    // jsdom has no real <canvas> 2D context (the "canvas" package isn't
    // installed), so the resize itself can't succeed here — this asserts
    // the graceful-degradation error, not the flat over-dimension
    // rejection this replaced. A real browser has a working 2D context and
    // returns `{ ok: true, file: <downscaled file>, ... }` instead.
    expect(result).toEqual({
      ok: false,
      error: "That image is too large to resize automatically. Please try a smaller file.",
    });
  });

  it("rejects a file that fails to decode as an image (wrong content behind a valid extension)", async () => {
    global.Image = FakeImage as unknown as typeof Image;
    URL.createObjectURL = vi.fn().mockReturnValue("blob:corrupt-url");
    URL.revokeObjectURL = vi.fn();

    const file = pngFile("corrupt.png", 1024);
    const result = await validateLogoFile(file);

    expect(result.ok).toBe(false);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:corrupt-url");
  });
});
