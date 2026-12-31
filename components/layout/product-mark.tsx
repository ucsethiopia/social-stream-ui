import { PETAL_PATH, STAMP_PATH } from "@/components/layout/logo-paths";
import { cn } from "@/lib/utils";

/** The accent petal points up; the other four are the same shape turned around the centre. */
const PETAL_ANGLES = [72, 144, 216, 288];

/** The drawing alone, for composing inside another 64-unit-tall SVG. */
export function ProductMarkArt() {
  return (
    <g transform="rotate(-9 32 32)">
      <path d={STAMP_PATH} className="fill-mark-stamp" />
      {PETAL_ANGLES.map((angle) => (
        <path key={angle} d={PETAL_PATH} transform={`rotate(${angle} 32 34)`} className="fill-mark" />
      ))}
      <path d={PETAL_PATH} className="fill-mark-accent" />
    </g>
  );
}

/** Social Stream's mark: a postage stamp with a five-petal flower. Same drawing as public/brand/social-stream-icon.svg. */
export function ProductMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("size-7 shrink-0", className)}>
      <ProductMarkArt />
    </svg>
  );
}
