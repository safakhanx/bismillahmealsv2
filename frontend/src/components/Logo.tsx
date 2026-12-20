import { Link } from "react-router-dom";
import { Soup } from "lucide-react";

// `compact` hides the name on phones, leaving only the bowl.
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      aria-label="Bismillah Meals home"
      className="flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-[#fbf8ee]">
        <Soup aria-hidden="true" className="size-6" />
      </span>
      <span
        className={`text-xl leading-none font-extrabold tracking-tight whitespace-nowrap ${
          compact ? "max-sm:hidden" : ""
        }`}
      >
        Bismillah Meals
      </span>
    </Link>
  );
}
