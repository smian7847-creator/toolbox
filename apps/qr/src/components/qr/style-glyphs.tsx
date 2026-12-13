import type { BodyShape, EyeBallShape, EyeFrameShape, FrameId } from "@/lib/qr/customization";
import { bodyModule, eyeBall, eyeFrame } from "@/lib/qr/shapes";

/**
 * Small previews for the style pickers, drawn with the exact same geometry
 * as the real code, so every tile shows precisely what you'll get.
 */

/** A fixed 5x5 sample with lines, corners and lone modules, to show how each shape connects. */
const SAMPLE = [
  [1, 1, 0, 1, 0],
  [1, 0, 0, 1, 1],
  [0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1],
  [1, 1, 0, 0, 1],
];

const on = (row: number, col: number) => SAMPLE[row]?.[col] === 1;

export function BodyGlyph({ shape }: { shape: BodyShape }) {
  let d = "";
  SAMPLE.forEach((cells, row) =>
    cells.forEach((cell, col) => {
      if (!cell) return;
      d += bodyModule(
        shape,
        col * 6,
        row * 6,
        6,
        { top: on(row - 1, col), right: on(row, col + 1), bottom: on(row + 1, col), left: on(row, col - 1) },
        row,
        col,
      );
    }),
  );
  return (
    <svg viewBox="-1 -1 32 32" className="size-7" aria-hidden="true">
      <path d={d} className="fill-current" />
    </svg>
  );
}

export function EyeFrameGlyph({ shape }: { shape: EyeFrameShape }) {
  return (
    <svg viewBox="-0.5 -0.5 29 29" className="size-7" aria-hidden="true">
      <path
        d={eyeFrame(shape, 0, 0, 4, "top-left")}
        fillRule={shape === "dotted" ? "nonzero" : "evenodd"}
        className="fill-current"
      />
      <rect x="8" y="8" width="12" height="12" className="fill-current opacity-25" />
    </svg>
  );
}

export function EyeBallGlyph({ shape }: { shape: EyeBallShape }) {
  return (
    <svg viewBox="-0.5 -0.5 29 29" className="size-7" aria-hidden="true">
      <path d={eyeFrame("square", 0, 0, 4, "top-left")} fillRule="evenodd" className="fill-current opacity-25" />
      <path d={eyeBall(shape, 8, 8, 4, "top-left")} className="fill-current" />
    </svg>
  );
}

export function FrameGlyph({ type }: { type: FrameId }) {
  const code = (x: number, y: number, size: number) => (
    <g className="fill-current">
      <rect x={x} y={y} width={size * 0.4} height={size * 0.4} />
      <rect x={x + size * 0.6} y={y} width={size * 0.4} height={size * 0.4} />
      <rect x={x} y={y + size * 0.6} width={size * 0.4} height={size * 0.4} />
      <rect x={x + size * 0.6} y={y + size * 0.6} width={size * 0.18} height={size * 0.18} />
    </g>
  );
  return (
    <svg viewBox="0 0 24 28" className="h-7 w-6 shrink-0" aria-hidden="true">
      {type === "none" && code(4, 6, 16)}
      {type === "bar-bottom" && (
        <>
          <rect x="2" y="1" width="20" height="26" rx="2.5" className="fill-current" />
          <rect x="4" y="3" width="16" height="16" fill="#fff" />
          {code(6, 5, 12)}
          <rect x="7" y="22" width="10" height="2" rx="1" fill="#fff" />
        </>
      )}
      {type === "bar-top" && (
        <>
          <rect x="2" y="1" width="20" height="26" rx="2.5" className="fill-current" />
          <rect x="7" y="4" width="10" height="2" rx="1" fill="#fff" />
          <rect x="4" y="9" width="16" height="16" fill="#fff" />
          {code(6, 11, 12)}
        </>
      )}
      {type === "outline" && (
        <>
          <rect x="2.5" y="1.5" width="19" height="19" rx="3" className="fill-none stroke-current" strokeWidth="1.6" />
          {code(6, 5, 12)}
          <rect x="6" y="23.5" width="12" height="2" rx="1" className="fill-current" />
        </>
      )}
      {type === "pill" && (
        <>
          {code(4, 1, 16)}
          <rect x="4" y="21" width="16" height="6" rx="3" className="fill-current" />
        </>
      )}
    </svg>
  );
}
