import { useId } from "react";

// A repeating lattice of 8-point stars with small 4-point stars in the gaps.
// The colour comes from a `text-*` class, because the lines use `currentColor`.

const TILE = 120;

// Builds a star outline by alternating between an outer and an inner radius.
function starPoints(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  points: number,
  startAngle = 0,
) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = startAngle + (Math.PI / points) * i;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

// These ratios make the lines run straight from one star into the next.
const half = TILE / 2;
const bigStar = starPoints(half, half, half, half * 0.541, 8);
const gap = TILE * 0.2071;
const corners = [
  [0, 0],
  [TILE, 0],
  [0, TILE],
  [TILE, TILE],
];

export function IslamicPattern({ className = "" }: { className?: string }) {
  const id = useId();

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <defs>
        <pattern
          id={id}
          width={TILE}
          height={TILE}
          patternUnits="userSpaceOnUse"
        >
          <g fill="none" stroke="currentColor" strokeWidth="5">
            <polygon points={bigStar} />
            {corners.map(([x, y]) => (
              <polygon
                key={`${x}-${y}`}
                points={starPoints(x, y, gap, gap * 0.414, 4, Math.PI / 4)}
              />
            ))}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
