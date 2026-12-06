// lib/titleSummary.js
//
// The small, display-ready shape the title pop-up needs. Two sources feed it:
//   shellFromListItem  - instantly, from the card that was clicked
//   summarizeTitle     - once the full details (getMovie / getTVShow) arrive
// Both return the same fields so the pop-up renders either without branching.
import {
  comingSoonLabel,
  formatRuntime,
  genreNamesOf,
  isTVShow,
  releaseYear,
  titleHref,
  titleName,
} from "./format";

const MAX_CAST_IN_POPUP = 6;

function formatRating(voteAverage) {
  return voteAverage ? Number(voteAverage).toFixed(1) : null;
}

function seasonCountLabel(count) {
  if (!count) return null;
  return count === 1 ? "1 Season" : `${count} Seasons`;
}

// What the pop-up can show before any network request finishes.
// The few fields a card or button needs to show itself and open the pop-up.
// Pages send this - not the whole TMDB record - across the server/client
// boundary: every card's props end up in the page's HTML, and dropping
// overviews, credits and recommendations from ~200 cards is most of its weight.
export function toLeanItem(item) {
  return {
    id: item.id,
    media_type: isTVShow(item) ? "tv" : "movie",
    title: titleName(item),
    poster_path: item.poster_path ?? null,
    backdrop_path: item.backdrop_path ?? null,
    release_date: item.release_date,
    first_air_date: item.first_air_date,
    vote_average: item.vote_average,
    genre_ids: item.genre_ids ?? (item.genres ?? []).map((genre) => genre.id).filter(Boolean),
    genre_names: genreNamesOf(item),
    is_unreleased: Boolean(item.is_unreleased),
  };
}

// A lean item plus what the home hero shows: one line of copy and the trailer.
export function toHeroItem(details) {
  return {
    ...toLeanItem(details),
    tagline: details.tagline ?? "",
    overview: (details.overview ?? "").slice(0, 200),
    trailers: (details.trailers ?? []).slice(0, 1),
  };
}

export function shellFromListItem(item) {
  const mediaType = isTVShow(item) ? "tv" : "movie";
  return {
    id: item.id,
    mediaType,
    title: titleName(item),
    overview: item.overview ?? "",
    backdropPath: item.backdrop_path ?? null,
    posterPath: item.poster_path ?? null,
    year: releaseYear(item),
    runtimeLabel: mediaType === "tv" ? seasonCountLabel(item.number_of_seasons) : formatRuntime(item.runtime),
    certification: item.certification ?? null,
    rating: formatRating(item.vote_average),
    genres: genreNamesOf(item).slice(0, 3),
    genreIds: item.genre_ids ?? (item.genres ?? []).map((genre) => genre.id).filter(Boolean),
    genreNames: genreNamesOf(item),
    castIds: (item.cast ?? []).map((person) => person.id),
    runtimeMinutes: mediaType === "tv" ? (item.episode_run_time?.[0] ?? null) : (item.runtime ?? null),
    isUnreleased: Boolean(item.is_unreleased),
    releaseLabel: item.is_unreleased ? comingSoonLabel(item) : null,
    trailerKey: item.trailers?.[0]?.key ?? null,
    credit: null,
    cast: [],
    seasons: [],
    href: titleHref(item),
  };
}

// Full details (as returned by getMovie / getTVShow) -> pop-up summary.
export function summarizeTitle(details, mediaType) {
  const isSeries = mediaType === "tv";
  const creditName = isSeries ? details.creator : details.director;

  return {
    ...shellFromListItem({ ...details, media_type: mediaType }),
    credit: creditName ? { label: isSeries ? "Created by" : "Director", name: creditName } : null,
    cast: (details.cast ?? []).slice(0, MAX_CAST_IN_POPUP),
    seasons: (details.seasons ?? []).map((season) => ({
      season_number: season.season_number,
      name: season.name,
      episode_count: season.episode_count ?? null,
    })),
  };
}
