"use client";

import { useEffect, useRef, useState } from "react";
import { compactProfileLabel } from "@/lib/store/profile";
import type { LatLng } from "@/lib/types";

interface GeocodeHit {
  label: string;
  location: LatLng;
}

/**
 * Debounced address search against /api/geocode (Nominatim, city-bounded).
 * Debounce keeps us inside Nominatim's 1 req/s usage policy.
 */
export function LocationSearch({
  id,
  placeholder,
  searchingLabel,
  onSelect,
  initialLabel = "",
}: {
  id: string;
  placeholder: string;
  searchingLabel: string;
  onSelect: (hit: GeocodeHit | null) => void;
  initialLabel?: string;
}) {
  const [query, setQuery] = useState(initialLabel);
  const [hits, setHits] = useState<GeocodeHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const chosen = useRef(initialLabel !== "");

  useEffect(() => {
    if (chosen.current) return; // don't re-search a just-picked label
    if (query.trim().length < 3) {
      return;
    }
    const controller = new AbortController();
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { results: GeocodeHit[] };
          if (controller.signal.aborted) return;
          setHits(data.results);
          setOpen(true);
        }
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setHits([]);
          setOpen(false);
        }
      } finally {
        if (controller.signal.aborted) return;
        setSearching(false);
      }
    }, 450);
    return () => {
      clearTimeout(handle);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="relative space-y-2">
      <input
        id={id}
        type="text"
        role="combobox"
        value={query}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(e) => {
          const next = e.target.value;
          chosen.current = false;
          setQuery(next);
          if (next.trim().length < 3) setHits([]);
          onSelect(null);
        }}
        onFocus={() => hits.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 pr-24 text-sm placeholder:text-ink-dim/70 focus:border-rain/60"
        aria-expanded={open && hits.length > 0}
        aria-controls={`${id}-results`}
        aria-autocomplete="list"
      />
      {searching ? (
        <span className="pointer-events-none absolute right-3 top-3.5 rounded-full bg-sky-deep/80 px-2 text-xs text-ink-dim">
          {searchingLabel}
        </span>
      ) : null}
      {open && hits.length > 0 ? (
        <ul
          id={`${id}-results`}
          role="listbox"
          className="glass glass-strong max-h-64 w-full overflow-auto rounded-xl bg-sky-mid/95 p-1 shadow-2xl"
        >
          {hits.map((hit) => (
            <li key={`${hit.location.lat},${hit.location.lng}`}>
              <button
                type="button"
                role="option"
                aria-selected={false}
                className="min-h-12 w-full rounded-lg px-3 py-2 text-left text-sm leading-snug break-words hover:bg-white/10 focus:bg-white/10"
                onMouseDown={() => {
                  chosen.current = true;
                  const label = compactProfileLabel(hit.label);
                  setQuery(label);
                  setHits([]);
                  setOpen(false);
                  onSelect({ ...hit, label });
                }}
              >
                {compactProfileLabel(hit.label)}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
