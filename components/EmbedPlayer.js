"use client";

// components/EmbedPlayer.js
//
// Player for a movie (`mediaType="movie"`) or one TV episode (`mediaType="tv"`
// with `season` and `episode`).
//
// The third-party stream is not loaded until the visitor presses play (or the
// parent passes `autoStart`), so browsing never contacts a provider. Below the
// picture sits a "Server" switch built from `EMBED_PROVIDERS` in
// lib/embeds.js; the choice is remembered across titles in localStorage.
//
// With a `titleRef` (see lib/library.js) it also remembers how far the
// visitor got and starts from there next time (usePlaybackProgress).
// To change what a player plays, give it a new `key`.
import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { ExternalLinkIcon, PlayIcon } from "./icons";
import usePlaybackProgress from "./usePlaybackProgress";
import { parseLibrary, readLibrarySnapshot, resumePositionFor } from "@/lib/library";
import {
  DEFAULT_EMBED_PROVIDER_ID,
  EMBED_PROVIDER_STORAGE_KEY,
  getEmbedProvider,
  listEmbedOptions,
} from "@/lib/embeds";

const PROVIDER_CHANGE_EVENT = "synox:embed-provider-changed";
let memoryProviderId = DEFAULT_EMBED_PROVIDER_ID;

function readStoredProviderId() {
  try {
    return getEmbedProvider(window.localStorage.getItem(EMBED_PROVIDER_STORAGE_KEY)).id;
  } catch {
    return getEmbedProvider(memoryProviderId).id;
  }
}

function subscribeToProvider(onChange) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PROVIDER_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PROVIDER_CHANGE_EVENT, onChange);
  };
}

function saveProviderId(providerId) {
  memoryProviderId = providerId;
  try {
    window.localStorage.setItem(EMBED_PROVIDER_STORAGE_KEY, providerId);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
  window.dispatchEvent(new Event(PROVIDER_CHANGE_EVENT));
}

const SWITCH_EASE = "ease-[cubic-bezier(0.32,0.72,0,1)]";

function PosterStage({ posterUrl, title, label, onPlay }) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play ${label}`}
      className="group absolute inset-0 flex items-center justify-center bg-neutral-900"
    >
      {posterUrl && (
        <Image src={posterUrl} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover opacity-70" />
      )}
      <span className="absolute inset-0 bg-black/30" />
      <span className="relative flex size-16 items-center justify-center rounded-full bg-white text-black shadow-xl transition duration-200 group-hover:scale-105 group-active:scale-95 md:size-20">
        <PlayIcon className="ml-1 size-7 md:size-8" />
      </span>
      <span className="sr-only">{title}</span>
    </button>
  );
}

// Segmented "Server 1 | Server 2 | Server 3" control. Arrow keys move between
// servers; the white thumb slides to the active one.
function ServerSwitch({ options, activeId, onSelect }) {
  const activeIndex = Math.max(0, options.findIndex((option) => option.id === activeId));

  function handleKeyDown(event) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = options[(activeIndex + step + options.length) % options.length];
    onSelect(next.id);
    event.currentTarget.querySelector(`[data-server="${next.id}"]`)?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Server"
      onKeyDown={handleKeyDown}
      className="relative inline-grid grid-flow-col auto-cols-fr rounded-full bg-white/10 p-1"
      style={{ "--count": options.length, "--index": activeIndex }}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 rounded-full bg-white transition-transform duration-300 motion-reduce:transition-none ${SWITCH_EASE}`}
        style={{
          width: "calc((100% - 0.5rem) / var(--count))",
          transform: "translateX(calc(var(--index) * 100%))",
        }}
      />
      {options.map((option, index) => {
        const isActive = option.id === activeId;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={`Server ${index + 1} (${option.name})`}
            data-server={option.id}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onSelect(option.id)}
            className={`relative z-10 cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-200 ${
              isActive ? "text-black" : "text-gray-300 hover:text-white"
            }`}
          >
            Server {index + 1}
          </button>
        );
      })}
    </div>
  );
}

// Seconds to resume from for this title/episode, read straight from storage at
// the moment playback starts (not reactive: the player must not reload as
// progress is saved).
function savedResumePosition(titleRef, season, episode) {
  if (!titleRef || typeof window === "undefined") return 0;
  return resumePositionFor(parseLibrary(readLibrarySnapshot()), titleRef, season ?? null, episode ?? null);
}

export default function EmbedPlayer({
  mediaType,
  tmdbId,
  title,
  season,
  episode,
  episodeTitle,
  posterUrl = null,
  autoStart = false,
  titleRef = null,
  runtimeSeconds = 0,
}) {
  const [started, setStarted] = useState(autoStart);
  const [startAt, setStartAt] = useState(() => (autoStart ? savedResumePosition(titleRef, season, episode) : 0));
  const iframeRef = useRef(null);
  const selectedProviderId = useSyncExternalStore(
    subscribeToProvider,
    readStoredProviderId,
    () => DEFAULT_EMBED_PROVIDER_ID
  );

  const options = listEmbedOptions({ mediaType, tmdbId, season, episode, startAt });
  const activeOption = options.find((option) => option.id === selectedProviderId) ?? options[0];

  const { getPosition } = usePlaybackProgress({
    iframeRef,
    titleRef,
    season,
    episode,
    isPlaying: started && Boolean(activeOption),
    startedAtSeconds: startAt,
    runtimeSeconds,
  });

  function play() {
    setStartAt(savedResumePosition(titleRef, season, episode));
    setStarted(true);
  }

  function switchServer(providerId) {
    if (started) setStartAt(Math.floor(getPosition()));
    saveProviderId(providerId);
  }

  if (!activeOption) {
    return (
      <div className="rounded-xl bg-white/5 p-8 text-center text-sm text-gray-400">
        Select a valid title or episode to start playback.
      </div>
    );
  }

  const label = mediaType === "tv" ? `S${season} E${episode}${episodeTitle ? ` · ${episodeTitle}` : ""}` : title;

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
        {started ? (
          <iframe
            ref={iframeRef}
            key={activeOption.url}
            src={activeOption.url}
            title={`${title} (${activeOption.name})`}
            allowFullScreen
            allow="encrypted-media; autoplay *; fullscreen *; picture-in-picture"
            referrerPolicy="origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <PosterStage posterUrl={posterUrl} title={title} label={label} onPlay={play} />
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <ServerSwitch options={options} activeId={activeOption.id} onSelect={switchServer} />
        <p className="min-w-0 flex-1 text-xs text-gray-400">
          <span className="font-medium text-gray-200">{label}</span>
          <span className="hidden sm:inline"> · Not playing? Try another server.</span>
        </p>
        <a
          href={activeOption.url}
          target="_blank"
          rel="noreferrer"
          aria-label="Open this stream in a new tab"
          title="Open in a new tab"
          className="flex size-9 items-center justify-center rounded-full text-gray-300 transition hover:bg-white/10 hover:text-white"
        >
          <ExternalLinkIcon />
        </a>
      </div>
    </div>
  );
}
