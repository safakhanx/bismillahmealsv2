import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { z } from "zod";

const AUTOCOMPLETE_URL = "http://localhost:3002/api/places/autocomplete";
const MIN_SEARCH_LENGTH = 3;
const DEBOUNCE_MS = 300;

const suggestionsResponseSchema = z.object({
  suggestions: z.array(
    z.object({
      placeId: z.string(),
      mainText: z.string(),
      secondaryText: z.string(),
      description: z.string(),
    }),
  ),
});
const errorResponseSchema = z.object({ error: z.string() });

type Suggestion = z.infer<typeof suggestionsResponseSchema>["suggestions"][number];

type AddressSearchProps = {
  id: string;
  label: string;
  // The text in the box: the picked suggestion, or what they typed.
  value: string;
  // Set only when they picked a suggestion; "" otherwise.
  placeId: string;
  // True when they ticked "I can't find my address".
  notListed: boolean;
  error?: string;
  onChange: (address: string, placeId: string) => void;
  onNotListedChange: (notListed: boolean) => void;
};

export function AddressSearch({
  id,
  label,
  value,
  placeId,
  notListed,
  error,
  onChange,
  onNotListedChange,
}: AddressSearchProps) {
  const listboxId = useId();
  const statusId = useId();
  const errorId = `${id}-error`;
  const inputRef = useRef<HTMLInputElement>(null);

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");

  // Search only while they're typing: not after picking a suggestion, and
  // not when they've said their address isn't listed.
  const canSearch =
    !notListed && !placeId && value.trim().length >= MIN_SEARCH_LENGTH;
  const showList = canSearch && open && suggestions.length > 0;

  useEffect(() => {
    if (!canSearch) return;

    // Cancels this request if they keep typing, so an older, slower
    // response can't replace newer results.
    const controller = new AbortController();

    // Wait for a short pause in typing before searching.
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${AUTOCOMPLETE_URL}?input=${encodeURIComponent(value.trim())}`,
          { signal: controller.signal },
        );
        const body: unknown = await response.json();

        if (!response.ok) {
          const parsedError = errorResponseSchema.safeParse(body);
          setSuggestions([]);
          setSearchMessage(
            parsedError.success
              ? parsedError.data.error
              : "Address search is unavailable right now.",
          );
          return;
        }

        const parsed = suggestionsResponseSchema.safeParse(body);
        const results = parsed.success ? parsed.data.suggestions : [];
        setSuggestions(results);
        setActiveIndex(-1);
        setOpen(document.activeElement === inputRef.current);
        setSearchMessage(
          results.length > 0
            ? `${results.length} suggestions found. Use the up and down arrows to choose.`
            : "No matches found. Try a nearby landmark, or tick the box below.",
        );
      } catch {
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setSearchMessage(
          "Address search is unavailable right now. Tick the box below to type your address.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [canSearch, value]);

  function pick(suggestion: Suggestion) {
    onChange(suggestion.description, suggestion.placeId);
    setOpen(false);
    setActiveIndex(-1);
    setSearchMessage("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!showList) {
      if (event.key === "ArrowDown" && canSearch && suggestions.length > 0) {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
    } else if (event.key === "Enter" && activeIndex >= 0) {
      // Pick the highlighted suggestion instead of submitting the form.
      event.preventDefault();
      pick(suggestions[activeIndex]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  }

  const describedBy = [error ? errorId : null, statusId]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={id}
          type="text"
          role={notListed ? undefined : "combobox"}
          aria-autocomplete={notListed ? undefined : "list"}
          aria-expanded={notListed ? undefined : showList}
          aria-controls={notListed ? undefined : listboxId}
          aria-activedescendant={
            showList && activeIndex >= 0
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          autoComplete="off"
          placeholder={
            notListed
              ? "Building, street and area"
              : "Search your building, street or area"
          }
          value={value}
          onChange={(event) => {
            // Editing the text means the picked suggestion no longer matches.
            onChange(event.currentTarget.value, "");
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          className={`w-full rounded-2xl border bg-white px-5 py-3.5 font-normal text-ink placeholder:text-ink-soft/80 outline-none transition-colors focus:border-ink focus:ring-2 focus:ring-ink/15 ${
            error ? "border-red-700" : "border-ink/20"
          }`}
        />

        {showList && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Address suggestions"
            className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-ink/15 bg-white py-2 shadow-xl shadow-ink/10"
          >
            {suggestions.map((suggestion, index) => (
              <li
                key={suggestion.placeId}
                id={`${listboxId}-option-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                // mousedown, not click: the input's blur would close the
                // list before a click could register.
                onMouseDown={(event) => {
                  event.preventDefault();
                  pick(suggestion);
                }}
                onMouseEnter={() => setActiveIndex(index)}
                className={`cursor-pointer px-5 py-3 ${
                  index === activeIndex ? "bg-lavender-mist" : ""
                }`}
              >
                <span className="block font-semibold">
                  {suggestion.mainText}
                </span>
                {suggestion.secondaryText && (
                  <span className="block text-sm text-ink-soft">
                    {suggestion.secondaryText}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {placeId && (
        <p className="font-medium text-emerald-800">
          ✓ Address selected.
        </p>
      )}

      {/* Read out by screen readers; shown when searching or nothing found. */}
      <p id={statusId} aria-live="polite" className="text-sm text-ink-soft">
        {canSearch ? (loading ? "Searching..." : searchMessage) : ""}
      </p>

      {error && (
        <span id={errorId} className="font-medium text-red-800" role="alert">
          {error}
        </span>
      )}

      <label className="flex cursor-pointer items-center gap-3 font-normal">
        <input
          type="checkbox"
          checked={notListed}
          onChange={(event) => {
            const checked = event.currentTarget.checked;
            onNotListedChange(checked);
            if (checked) {
              // A typed address has no place ID.
              onChange(value, "");
              setOpen(false);
            }
          }}
          className="size-4 accent-brand"
        />
        I can’t find my address in the suggestions
      </label>
    </div>
  );
}
