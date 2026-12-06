import { describe, expect, it } from "vitest";
import { shellFromListItem, summarizeTitle, toHeroItem, toLeanItem } from "./titleSummary";

describe("shellFromListItem", () => {
  it("shapes a movie list result for the pop-up", () => {
    const shell = shellFromListItem({
      id: 550,
      title: "Fight Club",
      overview: "An insomniac office worker...",
      backdrop_path: "/b.jpg",
      poster_path: "/p.jpg",
      release_date: "1999-10-15",
      vote_average: 8.4,
      genre_names: ["Drama", "Thriller", "Comedy", "Crime"],
    });

    expect(shell).toMatchObject({
      id: 550,
      mediaType: "movie",
      title: "Fight Club",
      year: "1999",
      rating: "8.4",
      genres: ["Drama", "Thriller", "Comedy"],
      href: "/movie/550",
      cast: [],
      seasons: [],
    });
  });

  it("recognises a series by its media type and links to the series page", () => {
    const shell = shellFromListItem({ id: 1396, name: "Breaking Bad", media_type: "tv", first_air_date: "2008-01-20" });

    expect(shell).toMatchObject({ mediaType: "tv", title: "Breaking Bad", year: "2008", href: "/tv/1396" });
  });

  it("uses the first trailer of a featured movie so the pop-up can play it at once", () => {
    const shell = shellFromListItem({ id: 1, title: "A", trailers: [{ key: "abc123" }] });

    expect(shell.trailerKey).toBe("abc123");
  });
});

describe("summarizeTitle", () => {
  it("adds director and the first six cast members for a movie", () => {
    const cast = Array.from({ length: 8 }, (_, index) => ({ id: index, name: `Actor ${index}` }));

    const summary = summarizeTitle(
      { id: 550, title: "Fight Club", runtime: 139, director: "David Fincher", cast, certification: "R", genres: [{ id: 18, name: "Drama" }] },
      "movie"
    );

    expect(summary.credit).toEqual({ label: "Director", name: "David Fincher" });
    expect(summary.cast).toHaveLength(6);
    expect(summary.runtimeLabel).toBe("2h 19m");
    expect(summary.certification).toBe("R");
    expect(summary.genres).toEqual(["Drama"]);
  });

  it("describes a series by its creator, season count and season list", () => {
    const summary = summarizeTitle(
      {
        id: 1396,
        name: "Breaking Bad",
        creator: "Vince Gilligan",
        number_of_seasons: 5,
        seasons: [{ season_number: 1, name: "Season 1", episode_count: 7, overview: "dropped" }],
      },
      "tv"
    );

    expect(summary.mediaType).toBe("tv");
    expect(summary.credit).toEqual({ label: "Created by", name: "Vince Gilligan" });
    expect(summary.runtimeLabel).toBe("5 Seasons");
    expect(summary.seasons).toEqual([{ season_number: 1, name: "Season 1", episode_count: 7 }]);
  });
});

describe("toLeanItem", () => {
  it("keeps what a card needs and drops the heavy TMDB fields", () => {
    const lean = toLeanItem({
      id: 1396,
      name: "Breaking Bad",
      first_air_date: "2008-01-20",
      overview: "A long synopsis...",
      genre_names: ["Drama"],
      cast: [{ id: 1 }],
      recommendations: { results: [{ id: 2 }] },
      poster_path: "/p.jpg",
    });

    expect(lean).toMatchObject({ id: 1396, media_type: "tv", title: "Breaking Bad", genre_names: ["Drama"], poster_path: "/p.jpg" });
    expect(lean).not.toHaveProperty("overview");
    expect(lean).not.toHaveProperty("cast");
    expect(lean).not.toHaveProperty("recommendations");
  });

  it("takes genre names from a details object's genre records", () => {
    const lean = toLeanItem({ id: 7, title: "Skyline Riders", genres: [{ id: 18, name: "Drama" }] });

    expect(lean.genre_names).toEqual(["Drama"]);
    expect(lean.genre_ids).toEqual([18]);
  });
});

describe("toHeroItem", () => {
  it("adds one line of copy and only the first trailer", () => {
    const hero = toHeroItem({
      id: 7,
      title: "Skyline Riders",
      tagline: "Ride.",
      overview: "x".repeat(500),
      trailers: [{ key: "a" }, { key: "b" }],
    });

    expect(hero.tagline).toBe("Ride.");
    expect(hero.overview).toHaveLength(200);
    expect(hero.trailers).toEqual([{ key: "a" }]);
  });
});
