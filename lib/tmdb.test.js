import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  getFeaturedMovies,
  getGenreMovies,
  getMovie,
  getMovies,
  CATEGORY_PRESETS,
  discoverTitles,
  getTVSeason,
  getTVShow,
  getTrending,
  getTrendingTV,
  imageUrl,
  searchMovies,
  searchTV,
} from "./tmdb";

// next/cache only works inside the Next.js runtime; caching is not under test.
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const TMDB = "https://api.themoviedb.org/3";
const server = setupServer();

// Technical boilerplate: TMDB's genre id -> name table that every list lookup consults.
function useGenreTable() {
  server.use(
    http.get(`${TMDB}/genre/movie/list`, () =>
      HttpResponse.json({ genres: [{ id: 12, name: "Adventure" }, { id: 18, name: "Drama" }] })
    )
  );
}

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  process.env.TMDB_TOKEN = "test-token";
});
afterEach(() => {
  server.resetHandlers();
  vi.clearAllMocks();
});

describe("getTrending", () => {
  it("returns the results with genre names and authenticates with the bearer token", async () => {
    useGenreTable();
    let authorization = null;
    server.use(
      http.get(`${TMDB}/trending/movie/week`, ({ request }) => {
        authorization = request.headers.get("Authorization");
        return HttpResponse.json({ results: [{ id: 7, title: "Skyline Riders", genre_ids: [12, 18, 999] }] });
      })
    );

    const movies = await getTrending();

    expect(movies).toEqual([
      { id: 7, title: "Skyline Riders", genre_ids: [12, 18, 999], genre_names: ["Adventure", "Drama"], is_unreleased: false },
    ]);
    expect(authorization).toBe("Bearer test-token");
  });

  it("throws a helpful error when TMDB_TOKEN is missing", async () => {
    delete process.env.TMDB_TOKEN;

    await expect(getTrending()).rejects.toThrow(/TMDB_TOKEN is not set/);
  });

  it("throws when TMDB answers with a server error", async () => {
    server.use(
      http.get(`${TMDB}/trending/movie/week`, () => new HttpResponse(null, { status: 500 }))
    );

    await expect(getTrending()).rejects.toThrow(/TMDB request failed: 500/);
  });
});

describe("getMovies", () => {
  it("fetches the list for a known category", async () => {
    useGenreTable();
    server.use(
      http.get(`${TMDB}/movie/top_rated`, () =>
        HttpResponse.json({ results: [{ id: 1, title: "The Last Signal", genre_ids: [18] }] })
      )
    );

    const movies = await getMovies("top_rated");

    expect(movies).toEqual([
      { id: 1, title: "The Last Signal", genre_ids: [18], genre_names: ["Drama"], is_unreleased: false },
    ]);
  });

  it("returns an empty list for an unknown category without calling TMDB", async () => {
    const movies = await getMovies("banana");

    expect(movies).toEqual([]);
  });
});

describe("searchMovies", () => {
  it("sends the query URL-encoded and returns the results", async () => {
    useGenreTable();
    let receivedQuery = null;
    server.use(
      http.get(`${TMDB}/search/movie`, ({ request }) => {
        receivedQuery = new URL(request.url).searchParams.get("query");
        return HttpResponse.json({ results: [{ id: 2, title: "Nairobi Nights" }] });
      })
    );

    const movies = await searchMovies("nairobi & nights");

    expect(receivedQuery).toBe("nairobi & nights");
    expect(movies).toEqual([{ id: 2, title: "Nairobi Nights", genre_names: [], is_unreleased: false }]);
  });
});

describe("getGenreMovies", () => {
  it("asks TMDB for the most popular movies of the genre", async () => {
    useGenreTable();
    let receivedParams = null;
    server.use(
      http.get(`${TMDB}/discover/movie`, ({ request }) => {
        receivedParams = Object.fromEntries(new URL(request.url).searchParams);
        return HttpResponse.json({ results: [{ id: 3, title: "Iron Monsoon", genre_ids: [12] }] });
      })
    );

    const movies = await getGenreMovies(12);

    expect(receivedParams).toEqual({ with_genres: "12", sort_by: "popularity.desc" });
    expect(movies[0].genre_names).toEqual(["Adventure"]);
  });
});

describe("getMovie", () => {
  it("requests credits, videos, recommendations, ratings and providers in one call", async () => {
    useGenreTable();
    let appended = null;
    server.use(
      http.get(`${TMDB}/movie/42`, ({ request }) => {
        appended = new URL(request.url).searchParams.get("append_to_response");
        return HttpResponse.json({ id: 42, title: "Glass Harbour" });
      })
    );

    const movie = await getMovie("42");

    expect(appended).toBe("credits,videos,recommendations,release_dates,watch/providers");
    expect(movie).toMatchObject({ id: 42, title: "Glass Harbour", trailers: [], cast: [], related: [] });
  });

  it("puts trailers before teasers and everything else under bonus content", async () => {
    useGenreTable();
    server.use(
      http.get(`${TMDB}/movie/42`, () =>
        HttpResponse.json({
          id: 42,
          videos: {
            results: [
              { key: "teaser1", name: "Teaser", site: "YouTube", type: "Teaser", official: true },
              { key: "making1", name: "Making of", site: "YouTube", type: "Behind the Scenes" },
              { key: "vimeo1", name: "Elsewhere", site: "Vimeo", type: "Trailer" },
              { key: "trailer1", name: "Trailer 1", site: "YouTube", type: "Trailer", official: true },
            ],
          },
        })
      )
    );

    const movie = await getMovie("42");

    expect(movie.trailers.map((video) => video.key)).toEqual(["trailer1", "teaser1"]);
    expect(movie.trailers[0].watchUrl).toBe("https://www.youtube.com/watch?v=trailer1");
    expect(movie.trailers[0].thumbnailUrl).toBe("https://i.ytimg.com/vi/trailer1/hqdefault.jpg");
    expect(movie.bonusVideos.map((video) => video.key)).toEqual(["making1"]);
  });

  it("derives director, US certification, top cast and a Kenyan streaming option", async () => {
    useGenreTable();
    server.use(
      http.get(`${TMDB}/movie/42`, () =>
        HttpResponse.json({
          id: 42,
          credits: {
            cast: [{ id: 1, name: "Amara Njoroge", character: "Wanjiru", profile_path: "/a.jpg" }],
            crew: [
              { name: "Some Editor", job: "Editor" },
              { name: "Mei Tanaka", job: "Director" },
            ],
          },
          release_dates: {
            results: [
              { iso_3166_1: "GB", release_dates: [{ certification: "15" }] },
              { iso_3166_1: "US", release_dates: [{ certification: "" }, { certification: "PG-13" }] },
            ],
          },
          "watch/providers": {
            results: {
              US: { flatrate: [{ provider_name: "Hulu", logo_path: "/hulu.png" }] },
              KE: { rent: [{ provider_name: "Apple TV", logo_path: "/atv.png" }] },
            },
          },
        })
      )
    );

    const movie = await getMovie("42");

    expect(movie.director).toBe("Mei Tanaka");
    expect(movie.certification).toBe("PG-13");
    expect(movie.cast).toEqual([
      {
        id: 1,
        name: "Amara Njoroge",
        character: "Wanjiru",
        photoUrl: "https://image.tmdb.org/t/p/w185/a.jpg",
      },
    ]);
    expect(movie.watchOption).toEqual({
      name: "Apple TV",
      logoUrl: "https://image.tmdb.org/t/p/w92/atv.png",
      offerLabel: "Rent",
    });
  });

  it("returns null when TMDB has no such movie", async () => {
    server.use(http.get(`${TMDB}/movie/999999`, () => new HttpResponse(null, { status: 404 })));

    const movie = await getMovie("999999");

    expect(movie).toBeNull();
  });

  it("returns null for a non-numeric id without calling TMDB", async () => {
    const movie = await getMovie("../account");

    expect(movie).toBeNull();
  });
});

describe("unreleased titles", () => {
  it("flags a movie whose release date is in the future", async () => {
    useGenreTable();
    server.use(
      http.get(`${TMDB}/movie/upcoming`, () =>
        HttpResponse.json({ results: [{ id: 9, title: "Far Horizon", release_date: "2999-01-01" }] })
      )
    );

    const movies = await getMovies("upcoming");

    expect(movies[0].is_unreleased).toBe(true);
  });
});

describe("discoverTitles for section pages", () => {
  it("ranks Top Rated by rating with a vote floor so obscure titles do not top the list", async () => {
    useGenreTable();
    let receivedParams = null;
    server.use(
      http.get(`${TMDB}/discover/movie`, ({ request }) => {
        receivedParams = Object.fromEntries(new URL(request.url).searchParams);
        return HttpResponse.json({ results: [], page: 1, total_pages: 1 });
      })
    );

    await discoverTitles({ type: "movie", ...CATEGORY_PRESETS.top_rated });

    expect(receivedParams.sort_by).toBe("vote_average.desc");
    expect(receivedParams["vote_count.gte"]).toBe("300");
  });

  it("limits Now Playing to titles released in the last 45 days", async () => {
    useGenreTable();
    let receivedParams = null;
    server.use(
      http.get(`${TMDB}/discover/movie`, ({ request }) => {
        receivedParams = Object.fromEntries(new URL(request.url).searchParams);
        return HttpResponse.json({ results: [], page: 1, total_pages: 1 });
      })
    );

    await discoverTitles({ type: "movie", ...CATEGORY_PRESETS.now_playing });

    const daysBetween =
      (new Date(receivedParams["primary_release_date.lte"]) - new Date(receivedParams["primary_release_date.gte"])) / 86_400_000;
    expect(daysBetween).toBe(45);
  });

  it("narrows the TV genre filter by name and year", async () => {
    useTVGenreTable();
    let receivedParams = null;
    server.use(
      http.get(`${TMDB}/discover/tv`, ({ request }) => {
        receivedParams = Object.fromEntries(new URL(request.url).searchParams);
        return HttpResponse.json({ results: [], page: 1, total_pages: 1 });
      })
    );

    await discoverTitles({ type: "tv", genre: "Drama", year: "2024", sort: "popular" });

    expect(receivedParams.with_genres).toBe("18");
    expect(receivedParams.first_air_date_year).toBe("2024");
  });
});

describe("getFeaturedMovies", () => {
  it("returns details for the top trending movies that have a backdrop", async () => {
    useGenreTable();
    server.use(
      http.get(`${TMDB}/trending/movie/week`, () =>
        HttpResponse.json({ results: [{ id: 1 }, { id: 2 }, { id: 3 }] })
      ),
      http.get(`${TMDB}/movie/1`, () => HttpResponse.json({ id: 1, backdrop_path: null })),
      http.get(`${TMDB}/movie/2`, () => HttpResponse.json({ id: 2, backdrop_path: "/two.jpg" })),
      http.get(`${TMDB}/movie/3`, () => HttpResponse.json({ id: 3, backdrop_path: "/three.jpg" }))
    );

    const featured = await getFeaturedMovies(2);

    expect(featured.map((movie) => movie.id)).toEqual([2, 3]);
  });
});

describe("imageUrl", () => {
  it("builds the full image link from a TMDB path and size", () => {
    expect(imageUrl("/abc.jpg", "w342")).toBe("https://image.tmdb.org/t/p/w342/abc.jpg");
  });

  it("defaults to the w500 size", () => {
    expect(imageUrl("/abc.jpg")).toBe("https://image.tmdb.org/t/p/w500/abc.jpg");
  });

  it("returns null when the movie has no image", () => {
    expect(imageUrl(null)).toBeNull();
  });
});

function useTVGenreTable() {
  server.use(
    http.get(`${TMDB}/genre/tv/list`, () =>
      HttpResponse.json({ genres: [{ id: 10765, name: "Sci-Fi & Fantasy" }, { id: 18, name: "Drama" }] })
    )
  );
}

describe("TV & episode TMDB helpers", () => {
  it("fetches trending TV shows tagged with media_type tv", async () => {
    useTVGenreTable();
    server.use(
      http.get(`${TMDB}/trending/tv/week`, () =>
        HttpResponse.json({ results: [{ id: 1396, name: "Breaking Bad", genre_ids: [18] }] })
      )
    );

    const shows = await getTrendingTV();

    expect(shows).toEqual([
      {
        id: 1396,
        name: "Breaking Bad",
        title: "Breaking Bad",
        media_type: "tv",
        genre_ids: [18],
        genre_names: ["Drama"],
        is_unreleased: false,
      },
    ]);
  });

  it("searches TV shows", async () => {
    useTVGenreTable();
    server.use(
      http.get(`${TMDB}/search/tv`, () =>
        HttpResponse.json({ results: [{ id: 94997, name: "House of the Dragon", genre_ids: [10765] }] })
      )
    );

    const shows = await searchTV("dragon");

    expect(shows[0]).toMatchObject({ id: 94997, title: "House of the Dragon", media_type: "tv" });
  });

  it("fetches TV show details with regular seasons sorted and certification derived", async () => {
    useTVGenreTable();
    server.use(
      http.get(`${TMDB}/tv/1396`, () =>
        HttpResponse.json({
          id: 1396,
          name: "Breaking Bad",
          created_by: [{ name: "Vince Gilligan" }],
          content_ratings: { results: [{ iso_3166_1: "US", rating: "TV-MA" }] },
          seasons: [
            { id: 1, season_number: 0, name: "Specials" },
            { id: 3, season_number: 2, name: "Season 2" },
            { id: 2, season_number: 1, name: "Season 1" },
          ],
        })
      )
    );

    const show = await getTVShow("1396");

    expect(show.creator).toBe("Vince Gilligan");
    expect(show.certification).toBe("TV-MA");
    expect(show.seasons.map((s) => s.season_number)).toEqual([1, 2]);
  });

  it("fetches season episodes and rejects non-numeric ids", async () => {
    server.use(
      http.get(`${TMDB}/tv/1396/season/1`, () =>
        HttpResponse.json({
          id: 3572,
          season_number: 1,
          name: "Season 1",
          episodes: [{ id: 62085, episode_number: 1, season_number: 1, name: "Pilot", runtime: 58 }],
        })
      )
    );

    const season = await getTVSeason(1396, 1);

    expect(season.episodes).toHaveLength(1);
    expect(season.episodes[0]).toMatchObject({ episode_number: 1, name: "Pilot", runtime: 58 });
    expect(await getTVSeason("bad", 1)).toBeNull();
  });
});
