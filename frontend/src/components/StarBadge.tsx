import type { ReactNode } from "react";

type StarBadgeProps = {
  children: ReactNode;
  className?: string; // set the size with `size-*` and the colour with `text-*`
};

// The 8-point star (two overlapping squares) with an icon or number inside.
export function StarBadge({ children, className = "" }: StarBadgeProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full"
        fill="currentColor"
      >
        <rect x="15" y="15" width="70" height="70" />
        <rect x="15" y="15" width="70" height="70" transform="rotate(45 50 50)" />
      </svg>
      <span className="relative text-ink">{children}</span>
    </span>
  );
}
