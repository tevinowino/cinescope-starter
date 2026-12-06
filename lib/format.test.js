import { describe, expect, it } from "vitest";
import { formatMetaLine, formatRuntime, genreNamesOf, releaseYear } from "./format";

describe("formatRuntime", () => {
  it("shows hours and minutes", () => {
    expect(formatRuntime(155)).toBe("2h 35m");
  });

  it("omits minutes on a whole hour", () => {
    expect(formatRuntime(120)).toBe("2h");
  });

  it("shows only minutes under an hour", () => {
    expect(formatRuntime(45)).toBe("45m");
  });

  it("returns null when the runtime is unknown", () => {
    expect(formatRuntime(0)).toBeNull();
    expect(formatRuntime(undefined)).toBeNull();
  });
});

describe("genreNamesOf", () => {
  it("reads genre_names from list results", () => {
    expect(genreNamesOf({ genre_names: ["Drama"] })).toEqual(["Drama"]);
  });

  it("reads names from the genre objects of a details result", () => {
    expect(genreNamesOf({ genres: [{ id: 18, name: "Drama" }] })).toEqual(["Drama"]);
  });

  it("returns an empty list when the movie has no genres", () => {
    expect(genreNamesOf({})).toEqual([]);
  });
});

describe("formatMetaLine", () => {
  it("joins the media type and the first two genres", () => {
    const movie = { genre_names: ["Action", "Drama", "Thriller"] };

    expect(formatMetaLine(movie)).toBe("Movie · Action · Drama");
  });

  it("honours a larger genre limit", () => {
    const movie = { genre_names: ["Action", "Drama", "Thriller"] };

    expect(formatMetaLine(movie, 3)).toBe("Movie · Action · Drama · Thriller");
  });

  it("labels TV shows as Series", () => {
    const show = { media_type: "tv", genre_names: ["Sci-Fi", "Drama"] };

    expect(formatMetaLine(show)).toBe("Series · Sci-Fi · Drama");
  });
});

describe("releaseYear", () => {
  it("returns the year of the release date or first air date", () => {
    expect(releaseYear({ release_date: "2025-03-14" })).toBe("2025");
    expect(releaseYear({ first_air_date: "2024-09-01" })).toBe("2024");
  });

  it("returns null when there is no release date", () => {
    expect(releaseYear({ release_date: "" })).toBeNull();
  });
});
