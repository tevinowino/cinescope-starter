"use client";

// components/useLibrary.js
//
// React access to the visitor's library (lib/library.js): the current
// library, plus actions that update it. Re-renders on any change, including
// from another tab. On the server and during hydration the library is empty.
import { useMemo, useSyncExternalStore } from "react";
import {
  EMPTY_LIBRARY,
  isInWatchlist,
  parseLibrary,
  readLibrarySnapshot,
  subscribeToLibrary,
  updateLibrary,
  withWatchlistToggled,
  withoutProgress,
} from "@/lib/library";

export default function useLibrary() {
  const snapshot = useSyncExternalStore(subscribeToLibrary, readLibrarySnapshot, () => null);
  const library = useMemo(() => (snapshot ? parseLibrary(snapshot) : EMPTY_LIBRARY), [snapshot]);

  return {
    library,
    isInWatchlist: (ref) => isInWatchlist(library, ref),
    toggleWatchlist: (ref) => updateLibrary((current) => withWatchlistToggled(current, ref)),
    removeProgress: (ref) => updateLibrary((current) => withoutProgress(current, ref)),
  };
}
