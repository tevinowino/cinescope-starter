import { describe, expect, it } from "vitest";
import { filterAndSortTitles, filtersToQuery, genreOptionsFrom, parseFilters } from "./filters";

const noFilters = { type: "", genre: "", year: "", rating: 0, sort: "relevance", soon: false };

describe("parseFilters", () => {
  it("falls back to defaults for junk values", () => {
    expect(parseFilters({ type: "podcast", year: "20x", rating: "99", sort: "random" })).toEqual(noFilters);
  });

  it("accepts valid values and the first of repeated params", () => {
    expect(parseFilters({ type: ["tv", "movie"], genre: "Drama", year: "2024", rating: "7", sort: "newest", soon: "1" })).toEqual({
      type: "tv",
      genre: "Drama",
      year: "2024",
      rating: 7,
      sort: "newest",
      soon: true,
    });
  });
});

describe("filtersToQuery", () => {
  it("omits defaults and includes extras", () => {
    expect(filtersToQuery({ ...noFilters, genre: "Drama", sort: "rating" }, { q: "dune" })).toBe("q=dune&genre=Drama&sort=rating");
  });

  it("is empty when nothing is set", () => {
    expect(filtersToQuery(noFilters)).toBe("");
  });
});

describe("filterAndSortTitles", () => {
  const items = [
    { id: 1, title: "Old Drama", release_date: "2019-05-01", genre_names: ["Drama"], vote_average: 8.1, popularity: 10 },
    { id: 2, name: "New Series", first_air_date: "2025-02-01", media_type: "tv", genre_names: ["Drama"], vote_average: 6.2, popularity: 50 },
    { id: 3, title: "Soon Action", release_date: "2999-01-01", genre_names: ["Action"], is_unreleased: true, popularity: 5 },
  ];

  it("filters by type, genre (case-insensitive), year, rating and coming soon", () => {
    expect(filterAndSortTitles(items, { ...noFilters, type: "tv" }).map((i) => i.id)).toEqual([2]);
    expect(filterAndSortTitles(items, { ...noFilters, genre: "drama" }).map((i) => i.id)).toEqual([1, 2]);
    expect(filterAndSortTitles(items, { ...noFilters, year: "2019" }).map((i) => i.id)).toEqual([1]);
    expect(filterAndSortTitles(items, { ...noFilters, rating: 7 }).map((i) => i.id)).toEqual([1]);
    expect(filterAndSortTitles(items, { ...noFilters, soon: true }).map((i) => i.id)).toEqual([3]);
  });

  it("sorts by popularity, rating and newest without mutating the input", () => {
    expect(filterAndSortTitles(items, { ...noFilters, sort: "popular" }).map((i) => i.id)).toEqual([2, 1, 3]);
    expect(filterAndSortTitles(items, { ...noFilters, sort: "rating" }).map((i) => i.id)).toEqual([1, 2, 3]);
    expect(filterAndSortTitles(items, { ...noFilters, sort: "newest" }).map((i) => i.id)).toEqual([3, 2, 1]);
    expect(items.map((i) => i.id)).toEqual([1, 2, 3]);
  });
});

describe("genreOptionsFrom", () => {
  it("lists unique genre names alphabetically", () => {
    const items = [{ genre_names: ["Drama", "Action"] }, { genre_names: ["Drama"] }];

    expect(genreOptionsFrom(items)).toEqual(["Action", "Drama"]);
  });
});
