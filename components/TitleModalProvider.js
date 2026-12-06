"use client";

// components/TitleModalProvider.js
//
// Lets any card or button open the title pop-up without navigating:
//   const { openTitle } = useTitleModal();
//   openTitle(item, { watch: true, origin: { x, y } });
// `item` is a movie or series (list result or full details), `watch` starts
// playback straight away, `resume` ({ season, episode }) picks the series
// episode to play, and `origin` is the viewport point the pop-up grows from
// (usually the centre of the clicked card).
//
// Without a provider, useTitleModal returns null and links fall back to
// ordinary navigation to the title's own page.
import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// The pop-up (player, episode list, cast...) is the heaviest client code on
// the site and is not needed to paint any page, so it loads separately - and is
// fetched while the browser is idle so it is ready by the time anyone clicks.
const loadTitleModal = () => import("./TitleModal");
const TitleModal = dynamic(loadTitleModal, { ssr: false });
const IDLE_PRELOAD_TIMEOUT_MS = 4000;

const TitleModalContext = createContext(null);

export function useTitleModal() {
  return useContext(TitleModalContext);
}

export default function TitleModalProvider({ children }) {
  const [request, setRequest] = useState(null);

  useEffect(() => {
    const schedule = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 1500));
    const handle = schedule(loadTitleModal, { timeout: IDLE_PRELOAD_TIMEOUT_MS });
    return () => (window.cancelIdleCallback ?? clearTimeout)(handle);
  }, []);

  const openTitle = useCallback((item, { watch = false, resume = null, origin = null } = {}) => {
    setRequest({ item, watch, resume, origin, openedAt: Date.now() });
  }, []);
  const closeTitle = useCallback(() => setRequest(null), []);
  const api = useMemo(() => ({ openTitle }), [openTitle]);

  return (
    <TitleModalContext.Provider value={api}>
      {children}
      {request && (
        <TitleModal
          key={request.openedAt}
          item={request.item}
          startWatching={request.watch}
          resume={request.resume}
          origin={request.origin}
          onClosed={closeTitle}
        />
      )}
    </TitleModalContext.Provider>
  );
}
