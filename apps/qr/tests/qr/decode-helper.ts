import QRCode from "qrcode";
import jsQR from "jsqr";

/**
 * Encodes `payload` with a real QR encoder (`qrcode`, independent of the
 * app's rendering library) into a raster image, then decodes it back with a
 * real QR reader (`jsqr`). This is how tests confirm a payload string
 * actually round-trips through a QR code, not just that it "looks right".
 * Pure JS on both ends — no native canvas/image codec needed.
 */
export function encodeThenDecode(payload: string, scale = 6, marginModules = 4): string | null {
  const qr = QRCode.create(payload, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const data = qr.modules.data;

  const totalModules = size + marginModules * 2;
  const width = totalModules * scale;
  const height = width;
  const rgba = new Uint8ClampedArray(width * height * 4).fill(255);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const isDark = (data[y * size + x] & 1) !== 0;
      if (!isDark) continue;

      const px0 = (x + marginModules) * scale;
      const py0 = (y + marginModules) * scale;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const idx = ((py0 + dy) * width + (px0 + dx)) * 4;
          rgba[idx] = 0;
          rgba[idx + 1] = 0;
          rgba[idx + 2] = 0;
          rgba[idx + 3] = 255;
        }
      }
    }
  }

  const result = jsQR(rgba, width, height);
  return result?.data ?? null;
}
