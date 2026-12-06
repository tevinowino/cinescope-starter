"use client";

// components/PickedForYou.js
//
// Recommendations from the visitor's taste: favourite genres and actors drawn
// from what they finished, started and saved (lib/taste.js). Only genre names
// and actor ids go to the server; ranking and removal of titles they already
// have happen here. Renders nothing until there is something to go on.
import { useEffect, useMemo, useState } from "react";
import MovieRow from "./MovieRow";
import useLibrary from "./useLibrary";
import { buildTasteProfile, rankForProfile } from "@/lib/taste";

const MAX_PICKS = 18;

export default function PickedForYou() {
  const { library } = useLibrary();
  const profile = useMemo(() => buildTasteProfile(library), [library]);
  const query = profile.hasSignal
    ? `genres=${encodeURIComponent(profile.genreNames.join(","))}&cast=${profile.actorIds.join(",")}`
    : null;
  const [loaded, setLoaded] = useState({ query: null, results: [] });

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    fetch(`/api/recommendations?${query}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : { results: [] }))
      .then((data) => setLoaded({ query, results: data.results ?? [] }))
      .catch(() => {});
    return () => controller.abort();
  }, [query]);

  const picks = useMemo(
    () => (loaded.query === query ? rankForProfile(loaded.results, profile).slice(0, MAX_PICKS) : []),
    [loaded, query, profile]
  );

  return <MovieRow title="Picked for You" subtitle={`Because you like ${profile.genreNames.join(", ")}`} movies={picks} />;
}
