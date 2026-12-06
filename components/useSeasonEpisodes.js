"use client";

// components/useSeasonEpisodes.js
//
// Loads the episodes of one season of a series from our season API and keeps
// every season already fetched, so switching back is instant.
//
// Returns { episodes, isLoading, error, retry }. `initialEpisodes` seeds the
// cache with a season the server already fetched (no request for it).
import { useEffect, useRef, useState } from "react";

export default function useSeasonEpisodes(showId, seasonNumber, initialEpisodes = null) {
  const [episodesBySeason, setEpisodesBySeason] = useState(() =>
    initialEpisodes ? { [seasonNumber]: initialEpisodes } : {}
  );
  const [errorsBySeason, setErrorsBySeason] = useState({});
  const [retryCount, setRetryCount] = useState(0);
  const requested = useRef(new Set(initialEpisodes ? [`${showId}:${seasonNumber}`] : []));

  useEffect(() => {
    if (seasonNumber == null) return;
    const requestKey = `${showId}:${seasonNumber}`;
    if (requested.current.has(requestKey)) return;
    requested.current.add(requestKey);

    fetch(`/api/tv/${showId}/season/${seasonNumber}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load season ${seasonNumber}.`);
        return response.json();
      })
      .then((data) => {
        setEpisodesBySeason((previous) => ({ ...previous, [seasonNumber]: data.episodes ?? [] }));
      })
      .catch((error) => {
        requested.current.delete(requestKey);
        setErrorsBySeason((previous) => ({ ...previous, [seasonNumber]: error.message }));
      });
  }, [showId, seasonNumber, retryCount]);

  const episodes = episodesBySeason[seasonNumber] ?? null;
  const error = errorsBySeason[seasonNumber] ?? null;

  function retry() {
    setErrorsBySeason((previous) => ({ ...previous, [seasonNumber]: null }));
    setRetryCount((count) => count + 1);
  }

  return { episodes: episodes ?? [], isLoading: episodes === null && !error, error, retry };
}
