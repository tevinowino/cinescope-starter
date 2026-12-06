// lib/tmdb.js
//
// The single gateway to the TMDB API. Pages call the exports below and
// never see URLs, tokens, or HTTP details.
//
// Contract:
//   - Authenticates with the TMDB v4 "API Read Access Token" in TMDB_TOKEN
//     (server-only env var; it must never reach the browser).
//   - List functions return TMDB's `results` array, each movie annotated with
//     `genre_names`.
//   - getMovie returns the movie with credits, videos and derived display
//     fields attached, or null when TMDB has no movie with that id.
//   - Any other failure throws, so Next.js renders the nearest error boundary
//     instead of a silently empty page.
//   - Responses are cached for an hour; TMDB data changes slowly and this keeps
//     us far below TMDB's rate limits.
import { cacheLife } from "next/cache";
import { isUnreleased } from "./format";
import { imageUrl } from "./images";

// Re-exported so pages keep a single import for everything TMDB.
export { imageUrl };

const TMDB_API_URL = "https://api.themoviedb.org/3";

// The movie lists we show in the navbar
export const categories = {
  popular: "Popular",
  top_rated: "Top Rated",
  upcoming: "Coming Soon",
  now_playing: "Now Playing",
};

// TV show lists shown on the TV browse page
export const tvCategories = {
  popular: "Popular TV",
  top_rated: "Top Rated TV",
  on_the_air: "On The Air",
  airing_today: "Airing Today",
};

// Performs an authenticated GET against TMDB and returns the parsed JSON.
// Returns null on 404 so callers can treat "not found" as a normal outcome.
async function tmdbGet(path, params = {}) {
  const token = process.env.TMDB_TOKEN;
  if (!token) {
    throw new Error(
      "TMDB_TOKEN is not set. Copy .env.example to .env.local, paste your TMDB Read Access Token, and restart the dev server."
    );
  }

  const url = new URL(`${TMDB_API_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });

  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`TMDB request failed: ${response.status} ${response.statusText} (${path})`);
  }
  return response.json();
}

// ---------------------------------------------------------------------------
// Lists. Every list result carries `genre_names` (TMDB only sends genre ids).
// ---------------------------------------------------------------------------

async function genreNameById(type = "movie") {
  const data = await tmdbGet(`/genre/${type}/list`);
  return new Map((data?.genres ?? []).map((genre) => [genre.id, genre.name]));
}

async function withGenreNames(items, type = "movie") {
  const names = await genreNameById(type);
  return items.map((item) => ({
    ...item,
    ...(type === "tv" ? { media_type: "tv", title: item.title ?? item.name } : {}),
    genre_names: (item.genre_ids ?? []).map((id) => names.get(id)).filter(Boolean),
    is_unreleased: isUnreleased(item, new Date()),
  }));
}

export async function getTrending() {
  "use cache";
  cacheLife("hours");
  const data = await tmdbGet("/trending/movie/week");
  return withGenreNames(data.results);
}

// `category` must be a key of `categories`; unknown keys yield an empty list.
export async function getMovies(category) {
  "use cache";
  cacheLife("hours");
  if (!(category in categories)) return [];
  const data = await tmdbGet(`/movie/${category}`);
  return withGenreNames(data.results);
}

// Most popular movies of one TMDB genre (e.g. 12 = Adventure).
export async function getGenreMovies(genreId) {
  "use cache";
  cacheLife("hours");
  const data = await tmdbGet("/discover/movie", {
    with_genres: genreId,
    sort_by: "popularity.desc",
  });
  return withGenreNames(data.results);
}

export async function searchMovies(query) {
  "use cache";
  cacheLife("hours");
  const data = await tmdbGet("/search/movie", { query });
  return withGenreNames(data.results);
}

// ---------------------------------------------------------------------------
// Movie details
// ---------------------------------------------------------------------------

// Regions whose streaming availability we show, in order of preference.
const WATCH_REGIONS = ["KE", "US"];
const WATCH_OFFER_LABELS = { flatrate: "Stream", rent: "Rent", buy: "Buy" };
const TRAILER_TYPES = ["Trailer", "Teaser"];
const MAX_VIDEOS_PER_SHELF = 6;
const MAX_CAST_SHOWN = 8;

function toVideo(video) {
  return {
    key: video.key,
    name: video.name,
    type: video.type,
    thumbnailUrl: `https://i.ytimg.com/vi/${video.key}/hqdefault.jpg`,
    watchUrl: `https://www.youtube.com/watch?v=${video.key}`,
  };
}

// Trailers first (real trailers before teasers), then everything else as
// bonus content. Only YouTube videos are usable.
function splitVideos(movie) {
  const youtube = (movie.videos?.results ?? []).filter((video) => video.site === "YouTube");
  const rank = (video) => TRAILER_TYPES.indexOf(video.type);
  const trailers = youtube
    .filter((video) => rank(video) !== -1)
    .sort((a, b) => rank(a) - rank(b) || Number(b.official) - Number(a.official));
  const bonus = youtube.filter((video) => rank(video) === -1);
  return {
    trailers: trailers.slice(0, MAX_VIDEOS_PER_SHELF).map(toVideo),
    bonusVideos: bonus.slice(0, MAX_VIDEOS_PER_SHELF).map(toVideo),
  };
}

function pickCertification(movie) {
  const us = movie.release_dates?.results?.find((entry) => entry.iso_3166_1 === "US");
  return us?.release_dates?.find((release) => release.certification)?.certification ?? null;
}

function pickWatchOption(movie) {
  const regions = movie["watch/providers"]?.results ?? {};
  for (const region of WATCH_REGIONS) {
    for (const offer of Object.keys(WATCH_OFFER_LABELS)) {
      const provider = regions[region]?.[offer]?.[0];
      if (provider) {
        return {
          name: provider.provider_name,
          logoUrl: imageUrl(provider.logo_path, "w92"),
          offerLabel: WATCH_OFFER_LABELS[offer],
        };
      }
    }
  }
  return null;
}

function pickCast(movie) {
  return (movie.credits?.cast ?? []).slice(0, MAX_CAST_SHOWN).map((person) => ({
    id: person.id,
    name: person.name,
    character: person.character ?? null,
    photoUrl: imageUrl(person.profile_path, "w185"),
  }));
}

// Returns TMDB's movie object (with `credits`, `videos`, ...) plus derived
// fields: `trailers`, `bonusVideos`, `director`, `certification`, `watchOption`,
// `cast` and `related`. Returns null when the movie does not exist.
export async function getMovie(id) {
  "use cache";
  cacheLife("hours");
  // TMDB ids are positive integers; reject anything else without a network call.
  if (!/^\d+$/.test(String(id))) return null;
  const movie = await tmdbGet(`/movie/${id}`, {
    append_to_response: "credits,videos,recommendations,release_dates,watch/providers",
  });
  if (!movie) return null;

  return {
    ...movie,
    is_unreleased: isUnreleased(movie, new Date()),
    ...splitVideos(movie),
    director: movie.credits?.crew?.find((person) => person.job === "Director")?.name ?? null,
    certification: pickCertification(movie),
    watchOption: pickWatchOption(movie),
    cast: pickCast(movie),
    related: await withGenreNames(movie.recommendations?.results ?? []),
  };
}

// The first `count` trending movies as full details (trailers included), for
// the home page hero. Movies without a backdrop image are skipped.
export async function getFeaturedMovies(count = 6) {
  "use cache";
  cacheLife("hours");
  const trending = await getTrending();
  const details = await Promise.all(trending.slice(0, count + 2).map((movie) => getMovie(movie.id)));
  return details.filter((movie) => movie?.backdrop_path).slice(0, count);
}

// ---------------------------------------------------------------------------
// TV shows & episodes
// ---------------------------------------------------------------------------

function pickTVRegulation(show) {
  const us = show.content_ratings?.results?.find((entry) => entry.iso_3166_1 === "US");
  return us?.rating || show.content_ratings?.results?.[0]?.rating || null;
}

export async function getTrendingTV() {
  "use cache";
  cacheLife("hours");
  const data = await tmdbGet("/trending/tv/week");
  return withGenreNames(data.results, "tv");
}

export async function getTVShows(category) {
  "use cache";
  cacheLife("hours");
  if (!(category in tvCategories)) return [];
  const data = await tmdbGet(`/tv/${category}`);
  return withGenreNames(data.results, "tv");
}

export async function searchTV(query) {
  "use cache";
  cacheLife("hours");
  const data = await tmdbGet("/search/tv", { query });
  return withGenreNames(data.results, "tv");
}

export async function getTVShow(id) {
  "use cache";
  cacheLife("hours");
  if (!/^\d+$/.test(String(id))) return null;
  const show = await tmdbGet(`/tv/${id}`, {
    append_to_response: "credits,videos,recommendations,content_ratings,watch/providers",
  });
  if (!show) return null;

  const seasons = (show.seasons ?? [])
    .filter((season) => season.season_number > 0)
    .sort((a, b) => a.season_number - b.season_number);

  return {
    ...show,
    media_type: "tv",
    title: show.name,
    is_unreleased: isUnreleased(show, new Date()),
    ...splitVideos(show),
    creator: show.created_by?.[0]?.name ?? null,
    certification: pickTVRegulation(show),
    watchOption: pickWatchOption(show),
    cast: pickCast(show),
    seasons,
    related: await withGenreNames(show.recommendations?.results ?? [], "tv"),
  };
}

export async function getTVSeason(tvId, seasonNumber) {
  "use cache";
  cacheLife("hours");
  if (!/^\d+$/.test(String(tvId)) || !/^\d+$/.test(String(seasonNumber))) return null;
  const data = await tmdbGet(`/tv/${tvId}/season/${seasonNumber}`);
  if (!data) return null;

  return {
    id: data.id,
    season_number: data.season_number,
    name: data.name,
    overview: data.overview ?? "",
    episodes: (data.episodes ?? []).map((episode) => ({
      id: episode.id,
      episode_number: episode.episode_number,
      season_number: episode.season_number,
      name: episode.name,
      overview: episode.overview ?? "",
      air_date: episode.air_date ?? null,
      runtime: episode.runtime ?? null,
      still_path: episode.still_path ?? null,
    })),
  };
}

// ---------------------------------------------------------------------------
// Coming soon, search, filtering and recommendations
// ---------------------------------------------------------------------------

const MAX_DISCOVER_PAGE = 20;
const MIN_VOTES_TO_RANK_BY_RATING = 300;
const MIN_VOTES_FOR_RATING_FILTER = 50;

function todayIso(daysAgo = 0) {
  return new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
}

// What each movie category page means as a discover query, so the page can be
// filtered and paged the same way as Browse. `recentDays`: released within the
// last N days (what "Now Playing" is).
export const CATEGORY_PRESETS = {
  popular: { sort: "popular" },
  top_rated: { sort: "rating" },
  upcoming: { soon: true, sort: "popular" },
  now_playing: { recentDays: 45, sort: "popular" },
};

// Series whose first episode has not aired yet.
export async function getUpcomingTV() {
  "use cache";
  cacheLife("hours");
  const data = await tmdbGet("/discover/tv", {
    "first_air_date.gte": todayIso(),
    sort_by: "popularity.desc",
    include_adult: "false",
  });
  return withGenreNames(data.results, "tv");
}

// Genre list for one media type: [{ id, name }].
async function genreList(mediaType) {
  const data = await tmdbGet(`/genre/${mediaType}/list`);
  return data?.genres ?? [];
}

// Genre names offered by the filters for "movie", "tv", or both ("").
export async function getGenreOptions(type = "") {
  "use cache";
  cacheLife("days");
  const types = type === "movie" || type === "tv" ? [type] : ["movie", "tv"];
  const lists = await Promise.all(types.map(genreList));
  return [...new Set(lists.flat().map((genre) => genre.name))].sort((a, b) => a.localeCompare(b));
}

// Genre name -> that media type's genre id. Exact match first, then a name that
// contains it ("Action" -> "Action & Adventure" for series). null if none.
async function resolveGenreId(mediaType, name) {
  const wanted = String(name).toLowerCase();
  const genres = await genreList(mediaType);
  const match =
    genres.find((genre) => genre.name.toLowerCase() === wanted) ??
    genres.find((genre) => genre.name.toLowerCase().includes(wanted));
  return match?.id ?? null;
}

// Movies and series matching `query`, interleaved so neither type drowns the
// other. Entries with no artwork at all are dropped: they are almost always
// junk records. Returns [] for a blank query.
export async function searchTitles(query) {
  "use cache";
  cacheLife("hours");
  const text = String(query ?? "").trim().slice(0, 100);
  if (!text) return [];

  const searches = [
    ["/search/movie", 1], ["/search/movie", 2], ["/search/tv", 1], ["/search/tv", 2],
  ].map(([path, page]) => tmdbGet(path, { query: text, page, include_adult: "false" }));
  const [movies1, movies2, shows1, shows2] = await Promise.all(searches);

  const movies = await withGenreNames([...(movies1?.results ?? []), ...(movies2?.results ?? [])]);
  const shows = await withGenreNames([...(shows1?.results ?? []), ...(shows2?.results ?? [])], "tv");

  const merged = [];
  for (let index = 0; index < Math.max(movies.length, shows.length); index++) {
    if (movies[index]) merged.push(movies[index]);
    if (shows[index]) merged.push(shows[index]);
  }
  return merged.filter((item) => item.poster_path || item.backdrop_path);
}

const DISCOVER_SORT = {
  movie: { popular: "popularity.desc", rating: "vote_average.desc", newest: "primary_release_date.desc" },
  tv: { popular: "popularity.desc", rating: "vote_average.desc", newest: "first_air_date.desc" },
};

// Filtered browsing straight from TMDB: one media type, optional genre name,
// year, minimum rating, sort, "coming soon only" and "released in the last N
// days" (`recentDays`). Returns
// { results, page, totalPages }.
export async function discoverTitles({ type = "movie", genre = "", year = "", rating = 0, sort = "popular", soon = false, recentDays = 0, page = 1 }) {
  "use cache";
  cacheLife("hours");
  const mediaType = type === "tv" ? "tv" : "movie";
  const dateField = mediaType === "tv" ? "first_air_date" : "primary_release_date";

  const params = {
    sort_by: DISCOVER_SORT[mediaType][sort] ?? DISCOVER_SORT[mediaType].popular,
    include_adult: "false",
    page: Math.min(Math.max(Number(page) || 1, 1), MAX_DISCOVER_PAGE),
  };
  if (genre) {
    const genreId = await resolveGenreId(mediaType, genre);
    if (genreId) params.with_genres = genreId;
  }
  if (year) params[mediaType === "tv" ? "first_air_date_year" : "primary_release_year"] = year;
  if (rating) {
    params["vote_average.gte"] = rating;
    params["vote_count.gte"] = MIN_VOTES_FOR_RATING_FILTER;
  }
  if (sort === "rating") params["vote_count.gte"] = MIN_VOTES_TO_RANK_BY_RATING;
  if (soon) params[`${dateField}.gte`] = todayIso();
  else if (recentDays) {
    params[`${dateField}.gte`] = todayIso(recentDays);
    params[`${dateField}.lte`] = todayIso();
  } else if (sort === "newest") params[`${dateField}.lte`] = todayIso();

  const data = await tmdbGet(`/discover/${mediaType}`, params);
  return {
    results: await withGenreNames(data?.results ?? [], mediaType),
    page: data?.page ?? 1,
    totalPages: Math.min(data?.total_pages ?? 1, MAX_DISCOVER_PAGE),
  };
}

// Candidates for "Picked for You": popular titles in the visitor's favourite
// genres (movies and series) and movies starring their favourite actors. Cast
// matches are tagged `matched_by: "cast"` so ranking can favour them.
export async function getPersonalizedPicks({ genreNames = [], actorIds = [] }) {
  "use cache";
  cacheLife("hours");
  const names = genreNames.slice(0, 3);
  const actors = actorIds.filter((id) => Number.isInteger(id) && id > 0).slice(0, 5);

  const [movieGenreIds, tvGenreIds] = await Promise.all(
    ["movie", "tv"].map(async (type) =>
      (await Promise.all(names.map((name) => resolveGenreId(type, name)))).filter(Boolean)
    )
  );

  const discover = (type, extra) =>
    tmdbGet(`/discover/${type}`, { sort_by: "popularity.desc", include_adult: "false", "vote_count.gte": 100, ...extra });

  const [moviesByGenre, showsByGenre, moviesByCast] = await Promise.all([
    movieGenreIds.length ? discover("movie", { with_genres: movieGenreIds.join("|") }) : null,
    tvGenreIds.length ? discover("tv", { with_genres: tvGenreIds.join("|") }) : null,
    actors.length ? discover("movie", { with_cast: actors.join("|") }) : null,
  ]);

  const castPicks = (await withGenreNames(moviesByCast?.results ?? [])).map((item) => ({ ...item, matched_by: "cast" }));
  const moviePicks = await withGenreNames(moviesByGenre?.results ?? []);
  const showPicks = await withGenreNames(showsByGenre?.results ?? [], "tv");

  const seen = new Set();
  return [...castPicks, ...moviePicks, ...showPicks].filter((item) => {
    const key = `${item.media_type ?? "movie"}:${item.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return !item.is_unreleased;
  });
}
