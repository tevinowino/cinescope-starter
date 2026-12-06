// lib/taste.js
//
// What the visitor seems to like, worked out from their library. Pure.
//
// Every title in the library votes for its genres and (when known) its cast.
// Votes are weighted by how strong the signal is:
//   finished watching  3   - they sat through all of it
//   on the watchlist   2   - they want it
//   started, unfinished 1  - curiosity at least
// The profile is the top genres and actors by total weight, plus the keys of
// every title already in the library so recommendations never repeat them.
import { selectFinished, titleKey } from "./library";

const WEIGHT_FINISHED = 3;
const WEIGHT_WATCHLIST = 2;
const WEIGHT_STARTED = 1;
const TOP_GENRES = 3;
const TOP_ACTORS = 5;

function addVotes(tally, keys, weight) {
  for (const key of keys ?? []) tally.set(key, (tally.get(key) ?? 0) + weight);
}

function topEntries(tally, count) {
  return [...tally.entries()]
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .slice(0, count);
}

// Genres are tallied by name, not id: movie and series genre ids differ.
export function buildTasteProfile(library) {
  const genreVotes = new Map();
  const actorVotes = new Map();
  const knownKeys = new Set();

  function vote(ref, weight) {
    knownKeys.add(titleKey(ref.mediaType, ref.id));
    addVotes(genreVotes, ref.genreNames, weight);
    addVotes(actorVotes, ref.castIds, weight);
  }

  const finishedKeys = new Set(selectFinished(library).map((record) => titleKey(record.mediaType, record.id)));
  for (const entry of library.watchlist) vote(entry, WEIGHT_WATCHLIST);
  for (const record of Object.values(library.progress)) {
    vote(record, finishedKeys.has(titleKey(record.mediaType, record.id)) ? WEIGHT_FINISHED : WEIGHT_STARTED);
  }

  const topGenres = topEntries(genreVotes, TOP_GENRES);
  return {
    hasSignal: topGenres.length > 0,
    genreNames: topGenres.map(([name]) => name),
    genreWeights: Object.fromEntries(topGenres),
    actorIds: topEntries(actorVotes, TOP_ACTORS).map(([id]) => id),
    knownKeys,
  };
}

// Orders candidate titles (TMDB list results with `genre_names`, optionally
// `matched_by: "cast"`) by how well they fit the profile, dropping anything the
// visitor already has in their library.
export function rankForProfile(candidates, profile) {
  const CAST_MATCH_BONUS = 4;

  return candidates
    .filter((item) => !profile.knownKeys.has(titleKey(item.media_type === "tv" ? "tv" : "movie", item.id)))
    .map((item) => {
      const genreScore = (item.genre_names ?? []).reduce((sum, name) => sum + (profile.genreWeights[name] ?? 0), 0);
      const castScore = item.matched_by === "cast" ? CAST_MATCH_BONUS : 0;
      return { item, score: genreScore + castScore + (item.vote_average ?? 0) / 10 };
    })
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}
