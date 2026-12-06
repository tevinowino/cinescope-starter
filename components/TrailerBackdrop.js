"use client";

// components/TrailerBackdrop.js
//
// A full-bleed backdrop image that turns into a muted, looping trailer after
// `playAfterMs` (default 4 seconds). The parent positions it (it fills its
// nearest positioned ancestor) and overlays its own content on top.
//
// Starts muted because browsers block autoplay with sound; the speaker button
// (shown once the trailer is playing) toggles sound through the YouTube
// iframe's postMessage API.
//
// YouTube's own UI must never show:
//   - The player is `inert` (no hover, so no hover controls) and scaled up 30%
//     inside the clipped area, which pushes the title bar and watermark it
//     draws at its edges out of view.
//   - Prev/next/pause buttons also appear when an embed is looped via the
//     `playlist` parameter or sits on an ended frame, so we never use
//     `playlist`, and never leave it on its ended frame: when the player
//     reports it ended the trailer is removed and the poster is shown again
//     (it does not restart). `onEnded`, if given, is also called, e.g. so the
//     home hero can move on to the next movie.
//
// To restart the delay for a different trailer, give this component a new
// `key` — state lives only as long as the component does.
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { VolumeOffIcon, VolumeOnIcon } from "./icons";

const DEFAULT_PLAY_AFTER_MS = 4000;
const YOUTUBE_STATE_ENDED = 0;

function embedUrl(trailerKey) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    controls: "0",
    disablekb: "1",
    modestbranding: "1",
    rel: "0",
    playsinline: "1",
    fs: "0",
    iv_load_policy: "3",
    cc_load_policy: "0",
    enablejsapi: "1",
  });
  return `https://www.youtube-nocookie.com/embed/${trailerKey}?${params}`;
}

function sendPlayerCommand(iframe, func, args = "") {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
}

// Asks the player to start sending its state changes to this window.
function subscribeToPlayerEvents(iframe) {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: "listening" }), "*");
}

export default function TrailerBackdrop({
  backdropUrl,
  alt,
  trailerKey,
  playAfterMs = DEFAULT_PLAY_AFTER_MS,
  priority = false,
  onEnded = null,
}) {
  const [trailerStarted, setTrailerStarted] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [muted, setMuted] = useState(true);
  const iframeRef = useRef(null);

  useEffect(() => {
    if (!trailerKey) return;
    const timer = setTimeout(() => setTrailerStarted(true), playAfterMs);
    return () => clearTimeout(timer);
  }, [trailerKey, playAfterMs]);

  useEffect(() => {
    if (!trailerStarted) return;
    function replayWhenEnded(message) {
      if (message.source !== iframeRef.current?.contentWindow) return;
      let data;
      try {
        data = typeof message.data === "string" ? JSON.parse(message.data) : message.data;
      } catch {
        return;
      }
      if (data?.event === "onStateChange" && data.info === YOUTUBE_STATE_ENDED) {
        setTrailerStarted(false);
        setVideoReady(false);
        setMuted(true);
        onEnded?.();
      }
    }
    window.addEventListener("message", replayWhenEnded);
    return () => window.removeEventListener("message", replayWhenEnded);
  }, [trailerStarted, onEnded]);

  function toggleSound() {
    sendPlayerCommand(iframeRef.current, muted ? "unMute" : "mute");
    setMuted(!muted);
  }

  return (
    <div className="absolute inset-0 overflow-hidden bg-linear-to-br from-sky-950 via-neutral-900 to-black">
      {backdropUrl && (
        <Image src={backdropUrl} alt={alt} fill preload={priority} fetchPriority={priority ? "high" : "auto"} sizes="100vw" quality={70} className="object-cover" />
      )}

      {trailerStarted && (
        // A size container lets the iframe cover the area at 16:9 without bars.
        // `inert` keeps every pointer and keyboard event away from the player,
        // so YouTube never reveals its hover controls.
        <div inert className="absolute inset-0 [container-type:size]">
          <iframe
            ref={iframeRef}
            src={embedUrl(trailerKey)}
            title={`${alt} trailer`}
            allow="autoplay; encrypted-media"
            onLoad={() => {
              subscribeToPlayerEvents(iframeRef.current);
              setVideoReady(true);
            }}
            className={`pointer-events-none absolute left-1/2 top-1/2 h-[max(100cqh,56.25cqw)] w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2 scale-[1.3] border-0 transition-opacity duration-700 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      )}

      {trailerStarted && videoReady && (
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? "Unmute trailer" : "Mute trailer"}
          className="absolute right-6 top-24 z-20 flex size-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70 md:right-12"
        >
          {muted ? <VolumeOffIcon /> : <VolumeOnIcon />}
        </button>
      )}
    </div>
  );
}
