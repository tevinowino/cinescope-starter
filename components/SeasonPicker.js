"use client";

// components/SeasonPicker.js
//
// "Season" drop-down. A native select keeps the keyboard, screen-reader and
// mobile-picker behaviour for free. Renders nothing for a single season.
export default function SeasonPicker({ seasons, value, onChange }) {
  if (seasons.length < 2) return null;

  return (
    <label className="inline-flex items-center gap-2 text-sm text-gray-300">
      <span className="sr-only sm:not-sr-only">Season</span>
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="cursor-pointer rounded-full bg-white/10 py-1.5 pl-4 pr-8 text-sm font-semibold text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-brand"
      >
        {seasons.map((season) => (
          <option key={season.season_number} value={season.season_number} className="bg-neutral-800">
            {season.name || `Season ${season.season_number}`}
          </option>
        ))}
      </select>
    </label>
  );
}
