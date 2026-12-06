import { describe, expect, it } from "vitest";
import {
  EMPTY_LIBRARY,
  isInWatchlist,
  parseLibrary,
  resumePositionFor,
  selectContinueWatching,
  selectFinished,
  toTitleRef,
  withProgress,
  withWatchlistToggled,
  withoutProgress,
} from "./library";

const movieRef = { id: 7, mediaType: "movie", title: "Skyline Riders", genreNames: ["Drama"], castIds: [1] };
const showRef = { id: 9, mediaType: "tv", title: "Night Shift", genreNames: ["Crime"], castIds: [2] };

describe("toTitleRef", () => {
  it("builds a movie ref from a TMDB details object", () => {
    const ref = toTitleRef({
      id: 7,
      title: "Skyline Riders",
      poster_path: "/p.jpg",
      genres: [{ id: 18, name: "Drama" }],
      cast: [{ id: 1 }, { id: 2 }],
      is_unreleased: true,
    });

    expect(ref).toMatchObject({
      id: 7,
      mediaType: "movie",
      title: "Skyline Riders",
      posterPath: "/p.jpg",
      genreIds: [18],
      genreNames: ["Drama"],
      castIds: [1, 2],
      isUnreleased: true,
    });
  });

  it("treats an item with only a first air date as a series", () => {
    const ref = toTitleRef({ id: 9, name: "Night Shift", first_air_date: "2024-01-01" });

    expect(ref.mediaType).toBe("tv");
    expect(ref.title).toBe("Night Shift");
  });
});

describe("watchlist", () => {
  it("adds a title, then removes it when toggled again", () => {
    const added = withWatchlistToggled(EMPTY_LIBRARY, movieRef, 1000);
    const removed = withWatchlistToggled(added, movieRef, 2000);

    expect(isInWatchlist(added, movieRef)).toBe(true);
    expect(added.watchlist[0].addedAt).toBe(1000);
    expect(isInWatchlist(removed, movieRef)).toBe(false);
  });

  it("keeps a movie and a series with the same id apart", () => {
    const library = withWatchlistToggled(EMPTY_LIBRARY, { ...movieRef, id: 5 }, 1);

    expect(isInWatchlist(library, { ...showRef, id: 5 })).toBe(false);
  });
});

describe("progress", () => {
  it("marks a title finished once 90% has been watched", () => {
    const library = withProgress(
      EMPTY_LIBRARY,
      { ref: movieRef, positionSeconds: 5400, durationSeconds: 6000 },
      10
    );

    expect(selectFinished(library)).toHaveLength(1);
    expect(selectContinueWatching(library)).toHaveLength(0);
  });

  it("lists unfinished titles by most recent first and ignores the first 20 seconds", () => {
    let library = withProgress(EMPTY_LIBRARY, { ref: movieRef, positionSeconds: 600, durationSeconds: 6000 }, 10);
    library = withProgress(library, { ref: showRef, positionSeconds: 300, durationSeconds: 3000, season: 1, episode: 2 }, 20);
    library = withProgress(library, { ref: { ...movieRef, id: 8 }, positionSeconds: 5, durationSeconds: 6000 }, 30);

    expect(selectContinueWatching(library).map((entry) => entry.id)).toEqual([9, 7]);
  });

  it("resumes a movie at its saved position but not when finished or barely started", () => {
    const started = withProgress(EMPTY_LIBRARY, { ref: movieRef, positionSeconds: 600, durationSeconds: 6000 }, 1);
    const finished = withProgress(EMPTY_LIBRARY, { ref: movieRef, positionSeconds: 5900, durationSeconds: 6000 }, 1);
    const barely = withProgress(EMPTY_LIBRARY, { ref: movieRef, positionSeconds: 10, durationSeconds: 6000 }, 1);

    expect(resumePositionFor(started, movieRef)).toBe(600);
    expect(resumePositionFor(finished, movieRef)).toBe(0);
    expect(resumePositionFor(barely, movieRef)).toBe(0);
  });

  it("resumes a series only for the episode that was being watched", () => {
    const library = withProgress(
      EMPTY_LIBRARY,
      { ref: showRef, season: 1, episode: 2, positionSeconds: 400, durationSeconds: 3000 },
      1
    );

    expect(resumePositionFor(library, showRef, 1, 2)).toBe(400);
    expect(resumePositionFor(library, showRef, 1, 3)).toBe(0);
  });

  it("forgets a title's progress", () => {
    const library = withProgress(EMPTY_LIBRARY, { ref: movieRef, positionSeconds: 600, durationSeconds: 6000 }, 1);

    expect(selectContinueWatching(withoutProgress(library, movieRef))).toEqual([]);
  });
});

describe("parseLibrary", () => {
  it("returns an empty library for missing or corrupt storage", () => {
    expect(parseLibrary(null)).toEqual(EMPTY_LIBRARY);
    expect(parseLibrary("{not json")).toEqual(EMPTY_LIBRARY);
  });

  it("reads a stored library", () => {
    const raw = JSON.stringify({ watchlist: [movieRef], progress: {} });

    expect(parseLibrary(raw).watchlist).toEqual([movieRef]);
  });
});
