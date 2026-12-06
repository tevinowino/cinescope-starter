// lib/format.js
//
// Turns TMDB movie fields into the short strings the UI displays. Pure
// functions only, so every page words things the same way.

// 155 -> "2h 35m", 45 -> "45m", 0 / null -> null (unknown runtime).
export function formatRuntime(minutes) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

// Genre names for a movie from either a list result (`genre_names`) or a
// details result (`genres` as {id, name} objects).
export function genreNamesOf(movie) {
  if (movie.genre_names) return movie.genre_names;
  return (movie.genres ?? []).map((genre) => genre.name);
}

export function isTVShow(item) {
  return item?.media_type === "tv" || (Boolean(item?.first_air_date) && !item?.release_date);
}

// "Movie · Action · Drama" or "Series · Sci-Fi · Drama" — at most `maxGenres` genres.
export function formatMetaLine(movie, maxGenres = 2) {
  const label = isTVShow(movie) ? "Series" : "Movie";
  return [label, ...genreNamesOf(movie).slice(0, maxGenres)].join(" · ");
}

// "2025-03-14" -> "2025"; missing date -> null.
export function releaseYear(movie) {
  const date = movie.release_date || movie.first_air_date;
  return date ? date.slice(0, 4) : null;
}

// Page address of a movie or series.
export function titleHref(item) {
  return isTVShow(item) ? `/tv/${item.id}` : `/movie/${item.id}`;
}

// Movies carry `title`, series carry `name`.
export function titleName(item) {
  return item.title ?? item.name;
}

// ---------------------------------------------------------------------------
// Release status
// ---------------------------------------------------------------------------

const UNRELEASED_STATUSES = ["Rumored", "Planned", "In Production", "Post Production"];

// "2026-03-14" for the given moment, in UTC (TMDB dates carry no time zone).
function isoDateOf(moment) {
  return moment.toISOString().slice(0, 10);
}

// True for a movie or series that has not come out yet: its release (or first
// air) date is after `now`, or - when TMDB has no date - its status says it is
// still in production. `now` is explicit so callers decide when "today" is.
export function isUnreleased(item, now) {
  const date = item.release_date || item.first_air_date;
  if (date) return date > isoDateOf(now);
  return UNRELEASED_STATUSES.includes(item.status);
}

// "2026-03-14" -> "March 14, 2026"; missing or malformed dates -> null.
export function formatReleaseDate(date) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

// "Coming March 14, 2026", or "Coming soon" when no date is known.
export function comingSoonLabel(item) {
  const date = formatReleaseDate(item.release_date || item.first_air_date);
  return date ? `Coming ${date}` : "Coming soon";
}
