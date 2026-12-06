"use client";

// components/usePlaybackProgress.js
//
// Records how far the visitor has watched an embedded player so they can
// resume later. Two sources, best first:
//   1. The player's own postMessage progress events (exact), when the
//      provider sends them (see lib/playbackEvents.js).
//   2. Otherwise an estimate: seconds the player has been on screen in a
//      visible tab, counted from where playback started.
// Saves every SAVE_EVERY_SECONDS and when the player goes away.
//
// Returns { getPosition } - the latest known position in seconds, so a
// server switch can restart where the viewer is.
import { useCallback, useEffect, useRef } from "react";
import { updateLibrary, withProgress } from "@/lib/library";
import { extractPlaybackTime } from "@/lib/playbackEvents";

const SAVE_EVERY_SECONDS = 15;

export default function usePlaybackProgress({
  iframeRef,
  titleRef,
  season,
  episode,
  isPlaying,
  startedAtSeconds,
  runtimeSeconds,
}) {
  const position = useRef(startedAtSeconds);
  const duration = useRef(runtimeSeconds);
  const heardFromPlayer = useRef(false);
  const lastSavedAt = useRef(0);

  const save = useCallback(() => {
    if (!titleRef || position.current <= 0) return;
    updateLibrary((library) =>
      withProgress(library, {
        ref: titleRef,
        season,
        episode,
        positionSeconds: position.current,
        durationSeconds: duration.current,
        isEstimate: !heardFromPlayer.current,
      })
    );
    lastSavedAt.current = Date.now();
  }, [titleRef, season, episode]);

  useEffect(() => {
    if (!isPlaying || !titleRef) return;

    function onMessage(event) {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const times = extractPlaybackTime(event.data);
      if (!times) return;
      heardFromPlayer.current = true;
      position.current = times.positionSeconds;
      if (times.durationSeconds) duration.current = times.durationSeconds;
      if (Date.now() - lastSavedAt.current >= SAVE_EVERY_SECONDS * 1000) save();
    }

    const heartbeat = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (!heardFromPlayer.current) position.current += SAVE_EVERY_SECONDS;
      save();
    }, SAVE_EVERY_SECONDS * 1000);

    window.addEventListener("message", onMessage);
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("pagehide", save);
      clearInterval(heartbeat);
      save();
    };
  }, [isPlaying, titleRef, iframeRef, save]);

  return { getPosition: () => position.current };
}
