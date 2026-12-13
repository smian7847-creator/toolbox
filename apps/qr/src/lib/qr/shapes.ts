import type { BodyShape, EyeBallShape, EyeFrameShape } from "./customization";

/**
 * Geometry for every module, eye frame and eye ball style, as SVG path data.
 * The same strings are used for SVG downloads and (via Path2D) for canvas
 * rendering, so PNG and SVG output are identical. All shapes here are our
 * own designs built from basic geometry.
 */

const f = (n: number) => Math.round(n * 1000) / 1000;

type Corners = [tl: number, tr: number, br: number, bl: number];

export function roundedRect(x: number, y: number, w: number, h: number, [tl, tr, br, bl]: Corners): string {
  return (
    `M${f(x + tl)} ${f(y)}H${f(x + w - tr)}` +
    (tr ? `A${f(tr)} ${f(tr)} 0 0 1 ${f(x + w)} ${f(y + tr)}` : "") +
    `V${f(y + h - br)}` +
    (br ? `A${f(br)} ${f(br)} 0 0 1 ${f(x + w - br)} ${f(y + h)}` : "") +
    `H${f(x + bl)}` +
    (bl ? `A${f(bl)} ${f(bl)} 0 0 1 ${f(x)} ${f(y + h - bl)}` : "") +
    `V${f(y + tl)}` +
    (tl ? `A${f(tl)} ${f(tl)} 0 0 1 ${f(x + tl)} ${f(y)}` : "") +
    "Z"
  );
}

export function circle(cx: number, cy: number, r: number): string {
  return `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
}

function polygon(points: [number, number][]): string {
  return `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;
}

function octagon(x: number, y: number, size: number, chamfer: number): string {
  const e = x + size;
  const b = y + size;
  return polygon([
    [x + chamfer, y],
    [e - chamfer, y],
    [e, y + chamfer],
    [e, b - chamfer],
    [e - chamfer, b],
    [x + chamfer, b],
    [x, b - chamfer],
    [x, y + chamfer],
  ]);
}

function diamond(x: number, y: number, size: number): string {
  const h = size / 2;
  return polygon([
    [x + h, y],
    [x + size, y + h],
    [x + h, y + size],
    [x, y + h],
  ]);
}

/** Deterministic 0..1 noise per cell, so "mosaic" looks the same on every render. */
function noise(row: number, col: number): number {
  const v = Math.sin(row * 127.1 + col * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export interface Neighbors {
  top: boolean;
  right: boolean;
  bottom: boolean;
  left: boolean;
}

/** Path for one dark data module at (x, y) of size s. */
export function bodyModule(
  shape: BodyShape,
  x: number,
  y: number,
  s: number,
  n: Neighbors,
  row: number,
  col: number,
): string {
  // A hair of overlap so neighbouring squares never show seams when anti-aliased.
  const o = s * 0.02;
  const free = (a: boolean, b: boolean) => !a && !b;
  switch (shape) {
    case "small-squares": {
      const inset = s * 0.12;
      return roundedRect(x + inset, y + inset, s - 2 * inset, s - 2 * inset, [0, 0, 0, 0]);
    }
    case "rounded":
    case "fluid": {
      // "fluid" also gets concave fillets in inside corners; see concaveFillet().
      const r = s / 2;
      return roundedRect(x - o, y - o, s + 2 * o, s + 2 * o, [
        free(n.top, n.left) ? r : 0,
        free(n.top, n.right) ? r : 0,
        free(n.bottom, n.right) ? r : 0,
        free(n.bottom, n.left) ? r : 0,
      ]);
    }
    case "dots":
      return circle(x + s / 2, y + s / 2, s * 0.45);
    case "small-dots":
      return circle(x + s / 2, y + s / 2, s * 0.36);
    case "classy":
    case "classy-rounded": {
      const big = shape === "classy" ? s * 0.8 : s * 0.65;
      const small = shape === "classy-rounded" ? s * 0.35 : 0;
      return roundedRect(x - o, y - o, s + 2 * o, s + 2 * o, [
        free(n.top, n.left) ? big : 0,
        free(n.top, n.right) ? small : 0,
        free(n.bottom, n.right) ? big : 0,
        free(n.bottom, n.left) ? small : 0,
      ]);
    }
    case "diamond":
      return diamond(x - o, y - o, s + 2 * o);
    case "vertical": {
      const w = s * 0.78;
      const r = w / 2;
      return roundedRect(x + (s - w) / 2, y - o, w, s + 2 * o, [n.top ? 0 : r, n.top ? 0 : r, n.bottom ? 0 : r, n.bottom ? 0 : r]);
    }
    case "horizontal": {
      const h = s * 0.78;
      const r = h / 2;
      return roundedRect(x - o, y + (s - h) / 2, s + 2 * o, h, [n.left ? 0 : r, n.right ? 0 : r, n.right ? 0 : r, n.left ? 0 : r]);
    }
    case "mosaic": {
      const size = s * (0.8 + 0.2 * noise(row, col));
      const inset = (s - size) / 2;
      return roundedRect(x + inset, y + inset, size, size, [0, 0, 0, 0]);
    }
    default:
      return roundedRect(x - o, y - o, s + 2 * o, s + 2 * o, [0, 0, 0, 0]);
  }
}

export type Corner = "top-left" | "top-right" | "bottom-right" | "bottom-left";

/**
 * The concave piece that fills the inside corner of an L-shaped run of
 * modules, for the "fluid" body shape. (x, y) is the corner point itself;
 * the fillet extends into the light cell on the given side.
 */
export function concaveFillet(x: number, y: number, r: number, corner: Corner): string {
  // Each fillet is the small square between the corner point and a quarter
  // circle bulging back toward it.
  switch (corner) {
    case "top-left":
      return `M${f(x)} ${f(y)}H${f(x + r)}A${f(r)} ${f(r)} 0 0 0 ${f(x)} ${f(y + r)}Z`;
    case "top-right":
      return `M${f(x)} ${f(y)}V${f(y + r)}A${f(r)} ${f(r)} 0 0 0 ${f(x - r)} ${f(y)}Z`;
    case "bottom-right":
      return `M${f(x)} ${f(y)}H${f(x - r)}A${f(r)} ${f(r)} 0 0 0 ${f(x)} ${f(y - r)}Z`;
    default:
      return `M${f(x)} ${f(y)}V${f(y - r)}A${f(r)} ${f(r)} 0 0 0 ${f(x + r)} ${f(y)}Z`;
  }
}

/** Which corner of an eye faces the middle of the code: used by "pointed" shapes. */
export type EyePosition = "top-left" | "top-right" | "bottom-left";

function pointedCorners(r: number, position: EyePosition): Corners {
  switch (position) {
    case "top-left":
      return [r, r, 0, r];
    case "top-right":
      return [r, r, r, 0];
    default:
      return [r, 0, r, r];
  }
}

function shapedSquare(
  shape: "square" | "rounded" | "extra-rounded" | "leaf" | "leaf-reverse" | "pointed",
  x: number,
  y: number,
  size: number,
  radius: { small: number; large: number },
  position: EyePosition,
): string {
  const { small, large } = radius;
  switch (shape) {
    case "rounded":
      return roundedRect(x, y, size, size, [small, small, small, small]);
    case "extra-rounded":
      return roundedRect(x, y, size, size, [large, large, large, large]);
    case "leaf":
      return roundedRect(x, y, size, size, [large, 0, large, 0]);
    case "leaf-reverse":
      return roundedRect(x, y, size, size, [0, large, 0, large]);
    case "pointed":
      return roundedRect(x, y, size, size, pointedCorners(large, position));
    default:
      return roundedRect(x, y, size, size, [0, 0, 0, 0]);
  }
}

/**
 * Path for the outer ring of an eye whose top-left corner is (x, y) and
 * module size is m. `cells` is 7 for the three finder eyes and 5 for the
 * smaller alignment patterns, which are drawn as matching mini eyes. Rings
 * are drawn with the even-odd rule (outer + hole), except "dotted".
 */
export function eyeFrame(
  shape: EyeFrameShape,
  x: number,
  y: number,
  m: number,
  position: EyePosition,
  cells = 7,
): string {
  const size = cells * m;
  const k = cells / 7;
  switch (shape) {
    case "circle":
      return circle(x + size / 2, y + size / 2, size / 2) + circle(x + size / 2, y + size / 2, size / 2 - m);
    case "octagon":
      return octagon(x, y, size, 2 * m * k) + octagon(x + m, y + m, size - 2 * m, 1.45 * m * k);
    case "dotted": {
      let d = "";
      for (let i = 0; i < cells; i += 1) {
        for (let j = 0; j < cells; j += 1) {
          if (i === 0 || j === 0 || i === cells - 1 || j === cells - 1) {
            d += circle(x + (j + 0.5) * m, y + (i + 0.5) * m, m * 0.52);
          }
        }
      }
      return d;
    }
    default:
      return (
        shapedSquare(shape, x, y, size, { small: 1.8 * m * k, large: 3 * m * k }, position) +
        shapedSquare(shape, x + m, y + m, size - 2 * m, { small: 1 * m * k, large: 2.2 * m * k }, position)
      );
  }
}

/** Path for the 3x3 center of an eye whose own top-left corner is (x, y). */
export function eyeBall(shape: EyeBallShape, x: number, y: number, m: number, position: EyePosition): string {
  const size = 3 * m;
  switch (shape) {
    case "circle":
      return circle(x + size / 2, y + size / 2, size / 2);
    case "octagon":
      return octagon(x, y, size, 0.9 * m);
    case "dots": {
      let d = "";
      for (let i = 0; i < 3; i += 1) {
        for (let j = 0; j < 3; j += 1) d += circle(x + (j + 0.5) * m, y + (i + 0.5) * m, m * 0.56);
      }
      return d;
    }
    case "horizontal":
      return [0, 1, 2]
        .map((i) => roundedRect(x, y + i * m - 0.02 * m, size, 1.04 * m, [0.5 * m, 0.5 * m, 0.5 * m, 0.5 * m]))
        .join("");
    default:
      return shapedSquare(shape, x, y, size, { small: 0.9 * m, large: 1.5 * m }, position);
  }
}
