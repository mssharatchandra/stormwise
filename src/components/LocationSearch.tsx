"use client";

import { useEffect, useRef, useState } from "react";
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
    const handle = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = (await res.json()) as { results: GeocodeHit[] };
          setHits(data.results);
          setOpen(true);
        }
      } finally {
        setSearching(false);
      }
    }, 450);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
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
        className="w-full rounded-xl border border-glass-border bg-white/5 px-4 py-3 text-sm placeholder:text-ink-dim/70 focus:border-rain/60"
      />
      {searching ? (
        <span className="absolute right-3 top-3.5 text-xs text-ink-dim">{searchingLabel}</span>
      ) : null}
      {open && hits.length > 0 ? (
        <ul className="glass glass-strong absolute z-20 mt-2 max-h-56 w-full overflow-auto p-1">
          {hits.map((hit) => (
            <li key={`${hit.location.lat},${hit.location.lng}`}>
              <button
                type="button"
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10"
                onMouseDown={() => {
                  chosen.current = true;
                  setQuery(hit.label.split(",").slice(0, 3).join(","));
                  setHits([]);
                  setOpen(false);
                  onSelect(hit);
                }}
              >
                {hit.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
