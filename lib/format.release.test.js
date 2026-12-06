import { describe, expect, it } from "vitest";
import { comingSoonLabel, formatReleaseDate, isUnreleased } from "./format";

const now = new Date("2026-06-15T12:00:00Z");

describe("isUnreleased", () => {
  it("is true when the release date is after today", () => {
    expect(isUnreleased({ release_date: "2026-06-16" }, now)).toBe(true);
  });

  it("is false when the release date is today", () => {
    expect(isUnreleased({ release_date: "2026-06-15" }, now)).toBe(false);
  });

  it("uses the first air date for series", () => {
    expect(isUnreleased({ first_air_date: "2027-01-01" }, now)).toBe(true);
  });

  it("falls back to an in-production status when there is no date", () => {
    expect(isUnreleased({ status: "In Production" }, now)).toBe(true);
    expect(isUnreleased({ status: "Released" }, now)).toBe(false);
  });
});

describe("formatReleaseDate", () => {
  it("spells out the date", () => {
    expect(formatReleaseDate("2026-03-14")).toBe("March 14, 2026");
  });

  it("returns null for missing or malformed dates", () => {
    expect(formatReleaseDate(undefined)).toBeNull();
    expect(formatReleaseDate("soon")).toBeNull();
  });
});

describe("comingSoonLabel", () => {
  it("includes the date when known", () => {
    expect(comingSoonLabel({ release_date: "2026-12-25" })).toBe("Coming December 25, 2026");
  });

  it("says Coming soon when no date is known", () => {
    expect(comingSoonLabel({})).toBe("Coming soon");
  });
});
