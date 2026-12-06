// lib/embeds.js
//
// Central registry for movie and TV episode embed providers.
//
// How to add a new provider:
//   Append one `createEmbedProvider({ ... })` entry to `EMBED_PROVIDERS` below.
//   The UI source switcher (`EmbedPlayer`) reads this list automatically, so no
//   component or page changes are needed.

// `resumeParam` is the query parameter the provider documents for "start at N
// seconds" (null when it documents none, so we send nothing). `fixedParams`
// are sent on every embed, e.g. the provider's accent colour.
function createEmbedProvider({ id, name, baseUrl, moviePath, episodePath, resumeParam = null, fixedParams = {} }) {
  const origin = baseUrl.replace(/\/+$/, "");

  return {
    id,
    name,
    baseUrl: origin,
    resumeParam,
    fixedParams,
    movieUrl: (tmdbId) => `${origin}${moviePath.replace("{id}", String(tmdbId))}`,
    episodeUrl: (tmdbId, season, episode) =>
      `${origin}${episodePath
        .replace("{id}", String(tmdbId))
        .replace("{season}", String(season))
        .replace("{episode}", String(episode))}`,
  };
}

export const EMBED_PROVIDERS = [
  createEmbedProvider({
    id: "vidy",
    name: "Vidy",
    baseUrl: "https://www.vidy.st",
    moviePath: "/movie/{id}",
    episodePath: "/tv/{id}/{season}/{episode}",
    // Documented on vidy.st: `progress` (seconds) and `color` (hex, no #).
    resumeParam: "progress",
    fixedParams: { color: "0ea5e9" },
  }),
  createEmbedProvider({
    id: "vidfast",
    name: "VidFast",
    baseUrl: "https://vidfast.vc",
    moviePath: "/movie/{id}",
    episodePath: "/tv/{id}/{season}/{episode}",
    // Documented on vidfast.vc: `startAt` (seconds) and `theme` (hex, no #).
    resumeParam: "startAt",
    fixedParams: { theme: "0ea5e9" },
  }),
  createEmbedProvider({
    id: "vidup",
    name: "VidUp",
    baseUrl: "https://vidup.to",
    moviePath: "/movie/{id}",
    episodePath: "/tv/{id}/{season}/{episode}",
    // Documented on vidup.to: `startAt` (seconds) and `theme` (hex, no #).
    resumeParam: "startAt",
    fixedParams: { theme: "0ea5e9" },
  }),
];

export const DEFAULT_EMBED_PROVIDER_ID = EMBED_PROVIDERS[0].id;
export const EMBED_PROVIDER_STORAGE_KEY = "synox:embed-provider";

function isPositiveInteger(value) {
  return /^\d+$/.test(String(value)) && Number(value) > 0;
}

// Resolves a provider by id, falling back to the first configured provider.
export function getEmbedProvider(providerId) {
  return EMBED_PROVIDERS.find((provider) => provider.id === providerId) ?? EMBED_PROVIDERS[0];
}

// Builds the embed iframe URL for either a movie or a TV episode.
// Returns null if required positive integer identifiers are missing or invalid.
//
// `startAt` (seconds, optional) asks the player to begin there, using the
// provider's own resume parameter (none for providers that document none).
export function buildEmbedUrl({ providerId, mediaType, tmdbId, season, episode, startAt }) {
  if (!isPositiveInteger(tmdbId)) return null;

  const provider = getEmbedProvider(providerId);
  if (!provider) return null;

  let url = null;
  if (mediaType === "movie") {
    url = provider.movieUrl(tmdbId);
  } else if (mediaType === "tv") {
    if (!isPositiveInteger(season) || !isPositiveInteger(episode)) return null;
    url = provider.episodeUrl(tmdbId, season, episode);
  }

  if (!url) return null;

  const params = new URLSearchParams(provider.fixedParams);
  const resumeSeconds = Math.floor(startAt ?? 0);
  if (provider.resumeParam && resumeSeconds > 0) params.set(provider.resumeParam, String(resumeSeconds));
  const query = params.toString();
  return query ? `${url}?${query}` : url;
}

// Returns all provider options with resolved embed URLs for a movie or episode.
export function listEmbedOptions({ mediaType, tmdbId, season, episode, startAt }) {
  return EMBED_PROVIDERS.map((provider) => ({
    id: provider.id,
    name: provider.name,
    baseUrl: provider.baseUrl,
    url: buildEmbedUrl({ providerId: provider.id, mediaType, tmdbId, season, episode, startAt }),
  })).filter((option) => Boolean(option.url));
}
