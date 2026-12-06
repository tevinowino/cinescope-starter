"use client";

// components/FilterBar.js
//
// Filter controls for search and browse. Every choice lives in the page's URL
// (so results can be shared and the back button works) and re-runs the page.
//   showType: false hides the type switch (pages that are already one kind).
//   showSoon: false hides the "Coming soon" switch (pages where it is implied).
//   showTypeAll: true  - type offers "All" (search filters both kinds);
//                false - Movies / TV only (browse queries one kind at a time).
// Genre options come from the server (`genres`).
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { FilterIcon } from "./icons";
import { RATING_OPTIONS, SORT_OPTIONS } from "@/lib/filters";

const FIRST_YEAR_OFFERED = 1960;
const SELECT =
  "cursor-pointer rounded-full bg-white/10 py-1.5 pl-3 pr-7 text-sm font-medium text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-brand";

function yearOptions() {
  // Rendered from a fixed range so the server and browser agree without
  // reading the clock; newer years than the cut-off are reachable via "Coming soon".
  const last = 2030;
  return Array.from({ length: last - FIRST_YEAR_OFFERED + 1 }, (_, index) => String(last - index));
}

function Select({ label, value, onChange, children }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-gray-300">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className={SELECT} aria-label={label}>
        {children}
      </select>
    </label>
  );
}

export default function FilterBar({ genres, filters, showType = true, showSoon = true, showTypeAll = true, sortOptions = SORT_OPTIONS }) {
  const router = useRouter();
  const pathname = usePathname();
  const currentParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function setParam(name, value) {
    const params = new URLSearchParams(currentParams.toString());
    if (value && value !== "relevance") params.set(name, value);
    else params.delete(name);
    params.delete("page");
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  function clearAll() {
    const params = new URLSearchParams();
    const query = currentParams.get("q");
    if (query) params.set("q", query);
    startTransition(() => router.replace(`${pathname}?${params.toString()}`, { scroll: false }));
  }

  const types = showTypeAll
    ? [["", "All"], ["movie", "Movies"], ["tv", "TV Shows"]]
    : [["movie", "Movies"], ["tv", "TV Shows"]];
  const hasActiveFilters = Boolean(filters.genre || filters.year || filters.rating || filters.soon || (showTypeAll && filters.type));

  return (
    <div className={`mb-8 flex flex-wrap items-center gap-2 transition-opacity ${isPending ? "opacity-60" : ""}`} role="group" aria-label="Filters">
      <FilterIcon className="mr-1 size-4 text-gray-400" />

      {showType && (
      <div role="radiogroup" aria-label="Type" className="inline-flex rounded-full bg-white/10 p-1">
        {types.map(([value, label]) => {
          const isActive = (filters.type || (showTypeAll ? "" : "movie")) === value;
          return (
            <button
              key={value || "all"}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setParam("type", value)}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-sm font-semibold transition-colors ${
                isActive ? "bg-white text-black" : "text-gray-300 hover:text-white"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      )}

      <Select label="Genre" value={filters.genre} onChange={(value) => setParam("genre", value)}>
        <option value="">Any genre</option>
        {genres.map((name) => (
          <option key={name} value={name} className="bg-neutral-800">
            {name}
          </option>
        ))}
      </Select>

      <Select label="Year" value={filters.year} onChange={(value) => setParam("year", value)}>
        <option value="">Any year</option>
        {yearOptions().map((year) => (
          <option key={year} value={year} className="bg-neutral-800">
            {year}
          </option>
        ))}
      </Select>

      <Select label="Minimum rating" value={String(filters.rating || "")} onChange={(value) => setParam("rating", value)}>
        <option value="">Any rating</option>
        {RATING_OPTIONS.map((rating) => (
          <option key={rating} value={rating} className="bg-neutral-800">
            {rating}+ rating
          </option>
        ))}
      </Select>

      <Select label="Sort by" value={filters.sort} onChange={(value) => setParam("sort", value)}>
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value} className="bg-neutral-800">
            {option.label}
          </option>
        ))}
      </Select>

      {showSoon && (
      <button
        type="button"
        role="switch"
        aria-checked={filters.soon}
        onClick={() => setParam("soon", filters.soon ? "" : "1")}
        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
          filters.soon ? "bg-white text-black" : "bg-white/10 text-gray-300 hover:bg-white/15 hover:text-white"
        }`}
      >
        Coming soon
      </button>
      )}

      {hasActiveFilters && (
        <button type="button" onClick={clearAll} className="cursor-pointer px-2 text-sm text-gray-400 underline-offset-4 hover:text-white hover:underline">
          Clear filters
        </button>
      )}
    </div>
  );
}
