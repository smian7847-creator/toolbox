/**
 * Backdrop of the hero text: the Docs tint block, plus a few solid squares that
 * break off its edge on wide screens. The product cards beside it are the other
 * blocks of the logo, so they fill their space edge to edge. Purely decorative.
 */

/** Column and row on an 8 by 5 raster, counted from the top left. */
const SQUARES = [
  { col: 6, row: 1, color: "bg-media" },
  { col: 8, row: 1, color: "bg-docs" },
  { col: 5, row: 2, color: "bg-docs" },
  { col: 7, row: 2, color: "bg-qr-mark" },
  { col: 8, row: 3, color: "bg-media" },
  { col: 6, row: 3, color: "bg-docs" },
  { col: 7, row: 4, color: "bg-media" },
  { col: 8, row: 5, color: "bg-qr-mark" },
];

export function HeroBlocks() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 animate-block-left bg-docs-tint motion-reduce:animate-none" />

      <div className="absolute bottom-12 right-0 hidden grid-cols-[repeat(8,1.75rem)] grid-rows-[repeat(5,1.75rem)] min-[1200px]:grid">
        {SQUARES.map((s, i) => (
          <span
            key={`${s.col}-${s.row}`}
            className={`${s.color} animate-square motion-reduce:animate-none`}
            style={{ gridColumn: s.col, gridRow: s.row, animationDelay: `${450 + i * 60}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
