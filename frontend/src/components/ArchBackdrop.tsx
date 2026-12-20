// A scalloped arch that fills its parent. The curved top keeps its shape,
// and the plain block underneath stretches to whatever height is left.
// Set the colour with a `text-*` class.

const ARCH_PATH = [
  "M600 0",
  "C612 52 672 78 738 98",
  "A112 112 0 0 1 892 172",
  "A112 112 0 0 1 1022 278",
  "A112 112 0 0 1 1120 410",
  "A118 118 0 0 1 1180 580",
  "V600 H20 V580",
  "A118 118 0 0 1 80 410",
  "A112 112 0 0 1 178 278",
  "A112 112 0 0 1 308 172",
  "A112 112 0 0 1 462 98",
  "C528 78 588 52 600 0 Z",
].join(" ");

export function ArchBackdrop({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute flex flex-col ${className}`}
    >
      <svg viewBox="0 0 1200 600" className="block w-full shrink-0" fill="currentColor">
        <path d={ARCH_PATH} />
      </svg>
      {/* 20 / 1200 = 1.667%, so the block lines up with the arch's sides */}
      <div className="mx-[1.667%] -mt-px grow bg-current" />
    </div>
  );
}
