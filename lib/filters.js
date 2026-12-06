// lib/filters.js
//
// Filtering and sorting for search and browse results, plus reading the
// filter choices from a page's URL query. Pure.
//
// Filter fields (all optional; empty = no restriction):
//   type    "movie" | "tv"
//   genre   a genre name, e.g. "Drama" (names, because movie and series genre
//           ids differ)
//   year    4-digit release / first-air year
//   rating  minimum TMDB rating, 0-10
//   sort    "relevance" (default order) | "popular" | "rating" | "newest"
//   soon    "1" = only titles that are not out yet
import { genreNamesOf, isTVShow, releaseYear } from "./format";

export const SORT_OPTIONS = [
  { value: "relevance", label: "Best match" },
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Highest rated" },
  { value: "newest", label: "Newest" },
];

export const RATING_OPTIONS = [6, 7, 8];

const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

function first(value) {
  return Array.isArray(value) ? value[0] : value;
}

// Next.js `searchParams` (or any plain object) -> clean filter values.
export function parseFilters(query = {}) {
  const type = first(query.type);
  const year = String(first(query.year) ?? "");
  const rating = Number(first(query.rating));
  const sort = first(query.sort);

  return {
    type: type === "movie" || type === "tv" ? type : "",
    genre: String(first(query.genre) ?? "").slice(0, 40),
    year: /^\d{4}$/.test(year) ? year : "",
    rating: rating > 0 && rating <= 10 ? rating : 0,
    sort: SORT_VALUES.includes(sort) ? sort : "relevance",
    soon: first(query.soon) === "1",
  };
}

// Filter values -> URL query string ("" when nothing is set).
export function filtersToQuery(filters, extra = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...extra })) if (value) params.set(key, value);
  if (filters.type) params.set("type", filters.type);
  if (filters.genre) params.set("genre", filters.genre);
  if (filters.year) params.set("year", filters.year);
  if (filters.rating) params.set("rating", String(filters.rating));
  if (filters.sort && filters.sort !== "relevance") params.set("sort", filters.sort);
  if (filters.soon) params.set("soon", "1");
  return params.toString();
}

function dateOf(item) {
  return item.release_date || item.first_air_date || "";
}

export function filterAndSortTitles(items, filters) {
  const kept = items.filter((item) => {
    if (filters.type && (isTVShow(item) ? "tv" : "movie") !== filters.type) return false;
    if (filters.genre && !genreNamesOf(item).some((name) => name.toLowerCase() === filters.genre.toLowerCase())) return false;
    if (filters.year && releaseYear(item) !== filters.year) return false;
    if (filters.rating && !((item.vote_average ?? 0) >= filters.rating)) return false;
    if (filters.soon && !item.is_unreleased) return false;
    return true;
  });

  const bySort = {
    popular: (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
    rating: (a, b) => (b.vote_average ?? 0) - (a.vote_average ?? 0),
    newest: (a, b) => dateOf(b).localeCompare(dateOf(a)),
  }[filters.sort];

  return bySort ? [...kept].sort(bySort) : kept;
}

// Unique genre names across `items`, alphabetical - the genre filter's options.
export function genreOptionsFrom(items) {
  return [...new Set(items.flatMap(genreNamesOf))].sort((a, b) => a.localeCompare(b));
}
