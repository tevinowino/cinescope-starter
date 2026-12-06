import { describe, expect, it } from "vitest";
import {
  buildEmbedUrl,
  DEFAULT_EMBED_PROVIDER_ID,
  EMBED_PROVIDERS,
  getEmbedProvider,
  listEmbedOptions,
} from "./embeds";

describe("EMBED_PROVIDERS", () => {
  it("includes Vidy, VidFast and VidUp in order", () => {
    expect(EMBED_PROVIDERS.map((p) => p.baseUrl)).toEqual([
      "https://www.vidy.st",
      "https://vidfast.vc",
      "https://vidup.to",
    ]);
    expect(DEFAULT_EMBED_PROVIDER_ID).toBe("vidy");
  });
});

describe("getEmbedProvider", () => {
  it("finds a configured provider by id", () => {
    expect(getEmbedProvider("vidfast").baseUrl).toBe("https://vidfast.vc");
    expect(getEmbedProvider("vidup").baseUrl).toBe("https://vidup.to");
  });

  it("falls back to the default provider for unknown ids", () => {
    expect(getEmbedProvider("unknown").id).toBe(DEFAULT_EMBED_PROVIDER_ID);
    expect(getEmbedProvider(undefined).id).toBe(DEFAULT_EMBED_PROVIDER_ID);
  });
});

describe("buildEmbedUrl", () => {
  it("builds movie embed URLs for all configured providers", () => {
    expect(buildEmbedUrl({ providerId: "vidy", mediaType: "movie", tmdbId: 550 })).toBe(
      "https://www.vidy.st/movie/550?color=0ea5e9"
    );
    expect(buildEmbedUrl({ providerId: "vidfast", mediaType: "movie", tmdbId: 550 })).toBe(
      "https://vidfast.vc/movie/550?theme=0ea5e9"
    );
    expect(buildEmbedUrl({ providerId: "vidup", mediaType: "movie", tmdbId: 550 })).toBe(
      "https://vidup.to/movie/550?theme=0ea5e9"
    );
  });

  it("builds TV episode embed URLs for all configured providers", () => {
    expect(
      buildEmbedUrl({ providerId: "vidy", mediaType: "tv", tmdbId: 1396, season: 2, episode: 7 })
    ).toBe("https://www.vidy.st/tv/1396/2/7?color=0ea5e9");
    expect(
      buildEmbedUrl({ providerId: "vidfast", mediaType: "tv", tmdbId: 1396, season: 2, episode: 7 })
    ).toBe("https://vidfast.vc/tv/1396/2/7?theme=0ea5e9");
    expect(
      buildEmbedUrl({ providerId: "vidup", mediaType: "tv", tmdbId: 1396, season: 2, episode: 7 })
    ).toBe("https://vidup.to/tv/1396/2/7?theme=0ea5e9");
  });

  it("returns null for invalid ids, seasons, episodes or media types", () => {
    expect(buildEmbedUrl({ providerId: "vidy", mediaType: "movie", tmdbId: "abc" })).toBeNull();
    expect(buildEmbedUrl({ providerId: "vidy", mediaType: "movie", tmdbId: 0 })).toBeNull();
    expect(buildEmbedUrl({ providerId: "vidy", mediaType: "tv", tmdbId: 1396, season: 0, episode: 1 })).toBeNull();
    expect(buildEmbedUrl({ providerId: "vidy", mediaType: "tv", tmdbId: 1396, season: 1, episode: -1 })).toBeNull();
    expect(buildEmbedUrl({ providerId: "vidy", mediaType: "music", tmdbId: 1396 })).toBeNull();
  });
});

describe("listEmbedOptions", () => {
  it("lists all provider URLs for a movie or episode", () => {
    const options = listEmbedOptions({ mediaType: "tv", tmdbId: 100, season: 1, episode: 3 });

    expect(options).toHaveLength(3);
    expect(options.map((o) => o.id)).toEqual(["vidy", "vidfast", "vidup"]);
    expect(options[0].url).toBe("https://www.vidy.st/tv/100/1/3?color=0ea5e9");
  });
});

describe("resume position", () => {
  it("uses Vidy's documented `progress` parameter alongside its colour", () => {
    const url = buildEmbedUrl({ providerId: "vidy", mediaType: "movie", tmdbId: 550, startAt: 125.7 });

    expect(url).toBe("https://www.vidy.st/movie/550?color=0ea5e9&progress=125");
  });

  it("uses `startAt` for VidFast and VidUp, with the brand colour as theme", () => {
    const vidfast = buildEmbedUrl({ providerId: "vidfast", mediaType: "tv", tmdbId: 1396, season: 1, episode: 2, startAt: 300 });
    const vidup = buildEmbedUrl({ providerId: "vidup", mediaType: "movie", tmdbId: 550, startAt: 300 });

    expect(vidfast).toBe("https://vidfast.vc/tv/1396/1/2?theme=0ea5e9&startAt=300");
    expect(vidup).toBe("https://vidup.to/movie/550?theme=0ea5e9&startAt=300");
  });

  it("ignores a start position of zero", () => {
    const url = buildEmbedUrl({ providerId: "vidy", mediaType: "movie", tmdbId: 550, startAt: 0 });

    expect(url).toBe("https://www.vidy.st/movie/550?color=0ea5e9");
  });
});
