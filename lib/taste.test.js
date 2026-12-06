import { describe, expect, it } from "vitest";
import { buildTasteProfile, rankForProfile } from "./taste";
import { EMPTY_LIBRARY, withProgress, withWatchlistToggled } from "./library";

describe("buildTasteProfile", () => {
  it("has no signal for an empty library", () => {
    expect(buildTasteProfile(EMPTY_LIBRARY).hasSignal).toBe(false);
  });

  it("weights finished titles above watchlist entries above started ones", () => {
    const finishedRef = { id: 1, mediaType: "movie", title: "A", genreNames: ["Drama"], castIds: [10] };
    const listedRef = { id: 2, mediaType: "movie", title: "B", genreNames: ["Comedy"], castIds: [20] };
    const startedRef = { id: 3, mediaType: "movie", title: "C", genreNames: ["Horror"], castIds: [30] };
    let library = withProgress(EMPTY_LIBRARY, { ref: finishedRef, positionSeconds: 95, durationSeconds: 100 }, 1);
    library = withWatchlistToggled(library, listedRef, 2);
    library = withProgress(library, { ref: startedRef, positionSeconds: 50, durationSeconds: 100 }, 3);

    const profile = buildTasteProfile(library);

    expect(profile.hasSignal).toBe(true);
    expect(profile.genreNames).toEqual(["Drama", "Comedy", "Horror"]);
    expect(profile.actorIds).toEqual([10, 20, 30]);
  });

  it("remembers every title in the library so it is not recommended again", () => {
    const ref = { id: 4, mediaType: "tv", title: "D", genreNames: ["Crime"], castIds: [] };

    const profile = buildTasteProfile(withWatchlistToggled(EMPTY_LIBRARY, ref, 1));

    expect(profile.knownKeys.has("tv:4")).toBe(true);
  });
});

describe("rankForProfile", () => {
  it("puts genre and cast matches first and drops titles already in the library", () => {
    const ref = { id: 1, mediaType: "movie", title: "Seen", genreNames: ["Drama"], castIds: [] };
    const profile = buildTasteProfile(withWatchlistToggled(EMPTY_LIBRARY, ref, 1));
    const candidates = [
      { id: 1, title: "Seen", genre_names: ["Drama"] },
      { id: 2, title: "Unrelated", genre_names: ["Western"] },
      { id: 3, title: "Same genre", genre_names: ["Drama"] },
      { id: 4, title: "Same actor", genre_names: ["Western"], matched_by: "cast" },
    ];

    const ranked = rankForProfile(candidates, profile);

    expect(ranked.map((item) => item.id)).toEqual([4, 3, 2]);
  });
});
