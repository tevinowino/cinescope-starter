// lib/library.js
//
// The visitor's personal library, kept in this browser's localStorage: a
// watchlist ("My List") and playback progress. No account, nothing leaves the
// device except anonymous genre / actor ids sent to ask for recommendations.
//
// Titles are identified by a *title ref*, the small record every other part
// of the app passes around:
//   { id, mediaType: "movie"|"tv", title, posterPath, backdropPath,
//     genreIds, genreNames, castIds, isUnreleased }
//
// The first half of this file is pure (library in, library out) so it can be
// tested and reused; the second half reads and writes localStorage and is
// shaped for React's useSyncExternalStore.
import { genreNamesOf, isTVShow } from "./format";

const STORAGE_KEY = "synox:library";
const CHANGE_EVENT = "synox:library-changed";
const MAX_PROGRESS_ENTRIES = 40;
const MAX_WATCHLIST_ENTRIES = 200;
const FINISHED_FRACTION = 0.9;
const MIN_RESUMABLE_SECONDS = 20;

export const EMPTY_LIBRARY = Object.freeze({ watchlist: [], progress: {} });

export function titleKey(mediaType, id) {
  return `${mediaType}:${id}`;
}

// A movie, series, list result or details object -> title ref.
export function toTitleRef(item) {
  const mediaType = item.mediaType ?? (isTVShow(item) ? "tv" : "movie");
  return {
    id: item.id,
    mediaType,
    title: item.title ?? item.name,
    posterPath: item.poster_path ?? item.posterPath ?? null,
    backdropPath: item.backdrop_path ?? item.backdropPath ?? null,
    genreIds: item.genre_ids ?? item.genreIds ?? (item.genres ?? []).map((genre) => genre.id).filter(Boolean),
    genreNames: item.genreNames ?? genreNamesOf(item),
    castIds: item.castIds ?? (item.cast ?? []).map((person) => person.id),
    isUnreleased: Boolean(item.is_unreleased ?? item.isUnreleased),
  };
}

// Title ref -> the list-item shape cards and the pop-up understand.
export function itemFromRef(ref) {
  return {
    id: ref.id,
    media_type: ref.mediaType,
    title: ref.title,
    poster_path: ref.posterPath,
    backdrop_path: ref.backdropPath,
    genre_ids: ref.genreIds,
    genre_names: ref.genreNames,
    is_unreleased: ref.isUnreleased,
  };
}

// ---------------------------------------------------------------------------
// Pure operations
// ---------------------------------------------------------------------------

export function parseLibrary(raw) {
  if (!raw) return EMPTY_LIBRARY;
  try {
    const data = JSON.parse(raw);
    return {
      watchlist: Array.isArray(data.watchlist) ? data.watchlist : [],
      progress: data.progress && typeof data.progress === "object" ? data.progress : {},
    };
  } catch {
    return EMPTY_LIBRARY;
  }
}

export function isInWatchlist(library, ref) {
  const key = titleKey(ref.mediaType, ref.id);
  return library.watchlist.some((entry) => titleKey(entry.mediaType, entry.id) === key);
}

// Adds the title to the front of the watchlist, or removes it if present.
export function withWatchlistToggled(library, ref, now = Date.now()) {
  if (isInWatchlist(library, ref)) {
    const key = titleKey(ref.mediaType, ref.id);
    return { ...library, watchlist: library.watchlist.filter((entry) => titleKey(entry.mediaType, entry.id) !== key) };
  }
  const entry = { ...ref, addedAt: now };
  return { ...library, watchlist: [entry, ...library.watchlist].slice(0, MAX_WATCHLIST_ENTRIES) };
}

// Records how far the visitor got. `update` = { ref, season?, episode?,
// positionSeconds, durationSeconds, isEstimate }. One record per title: for a
// series it follows the episode last watched.
export function withProgress(library, update, now = Date.now()) {
  const { ref, positionSeconds, durationSeconds } = update;
  const key = titleKey(ref.mediaType, ref.id);
  const finished = durationSeconds > 0 && positionSeconds / durationSeconds >= FINISHED_FRACTION;

  const record = {
    ...ref,
    season: update.season ?? null,
    episode: update.episode ?? null,
    positionSeconds: Math.round(positionSeconds),
    durationSeconds: Math.round(durationSeconds || 0),
    finished,
    isEstimate: Boolean(update.isEstimate),
    updatedAt: now,
  };

  const progress = { ...library.progress, [key]: record };
  const newest = Object.values(progress)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_PROGRESS_ENTRIES);
  return { ...library, progress: Object.fromEntries(newest.map((entry) => [titleKey(entry.mediaType, entry.id), entry])) };
}

export function withoutProgress(library, ref) {
  const progress = { ...library.progress };
  delete progress[titleKey(ref.mediaType, ref.id)];
  return { ...library, progress };
}

// Where to resume `ref` (and, for a series, the given episode): seconds into
// the video, or 0 when there is nothing worth resuming.
export function resumePositionFor(library, ref, season = null, episode = null) {
  const record = library.progress[titleKey(ref.mediaType, ref.id)];
  if (!record || record.finished) return 0;
  if (ref.mediaType === "tv" && (record.season !== season || record.episode !== episode)) return 0;
  return record.positionSeconds >= MIN_RESUMABLE_SECONDS ? record.positionSeconds : 0;
}

// Unfinished titles, most recently watched first.
export function selectContinueWatching(library) {
  return Object.values(library.progress)
    .filter((record) => !record.finished && record.positionSeconds >= MIN_RESUMABLE_SECONDS)
    .sort((a, b) => b.updatedAt - a.updatedAt);
}

// Titles watched to (nearly) the end.
export function selectFinished(library) {
  return Object.values(library.progress).filter((record) => record.finished);
}

// ---------------------------------------------------------------------------
// localStorage binding (browser only)
// ---------------------------------------------------------------------------

export function readLibrarySnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function subscribeToLibrary(onChange) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

// Applies `change` (library -> library) to what is stored and tells listeners.
export function updateLibrary(change) {
  const next = change(parseLibrary(readLibrarySnapshot()));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked (private mode): the library simply is not saved.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
