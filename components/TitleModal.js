"use client";

// components/TitleModal.js
//
// The pop-up for one movie or series: trailer, a Watch button that swaps the
// trailer for the player (with the server switch), episodes for series, the
// cast, and a "More Info" link to the full page.
//
// It is a native <dialog>: top layer, focus trap, Escape and focus return
// come from the browser. Open and close are animated with data-state (see
// `.title-modal` in globals.css); the pop-up grows from the clicked card and
// shrinks back into it. Rendered only while open; `onClosed` fires once the
// close animation has finished so the provider can unmount it.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import EmbedPlayer from "./EmbedPlayer";
import EpisodePanel from "./EpisodePanel";
import { CloseIcon, InfoIcon, PlayIcon } from "./icons";
import TheatreLayout from "./TheatreLayout";
import TrailerBackdrop from "./TrailerBackdrop";
import WatchlistButton from "./WatchlistButton";
import useSeasonEpisodes from "./useSeasonEpisodes";
import { imageUrl } from "@/lib/images";
import { toTitleRef } from "@/lib/library";
import { shellFromListItem } from "@/lib/titleSummary";

const CLOSE_ANIMATION_MS = 260;
const TRAILER_DELAY_MS = 1500;

function useTitleSummary(item) {
  const shell = shellFromListItem(item);
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/title/${shell.mediaType}/${shell.id}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load title");
        return response.json();
      })
      .then(setLoaded)
      .catch((error) => {
        if (error.name !== "AbortError") setFailed(true);
      });
    return () => controller.abort();
  }, [shell.mediaType, shell.id]);

  return { title: loaded ?? shell, isLoading: !loaded && !failed, failed };
}

function MetaLine({ title }) {
  const parts = [
    title.mediaType === "tv" ? "Series" : "Movie",
    ...title.genres.slice(0, 2),
    title.year,
    title.runtimeLabel,
  ].filter(Boolean);

  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-200">
      {parts.join(" · ")}
      {title.certification && (
        <span className="rounded border border-white/40 px-1 text-xs text-gray-300">{title.certification}</span>
      )}
      {title.rating && <span className="tabular-nums text-gray-300">{title.rating} on TMDB</span>}
    </p>
  );
}

function CastList({ cast }) {
  if (cast.length === 0) return null;
  return (
    <section aria-label="Cast">
      <h3 className="mb-3 text-base font-bold">Cast</h3>
      <ul className="no-scrollbar -mx-1 flex gap-5 overflow-x-auto px-1">
        {cast.map((person) => (
          <li key={person.id} className="w-20 shrink-0 text-center">
            <span className="relative mx-auto block size-16 overflow-hidden rounded-full bg-neutral-700">
              {person.photoUrl && <Image src={person.photoUrl} alt="" fill sizes="64px" className="object-cover" />}
            </span>
            <span className="mt-2 block text-xs font-medium leading-tight">{person.name}</span>
            {person.character && (
              <span className="mt-0.5 block text-[11px] leading-tight text-gray-400">{person.character}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Episodes({ title, activeSeason, onSeasonChange, activeEpisode, onEpisodeSelect, fillHeight = false }) {
  const { episodes, isLoading, error, retry } = useSeasonEpisodes(title.id, activeSeason);

  return (
    <EpisodePanel
      seasons={title.seasons}
      activeSeason={activeSeason}
      onSeasonChange={onSeasonChange}
      episodes={episodes}
      isLoading={isLoading}
      error={error}
      retry={retry}
      activeEpisode={activeEpisode}
      onEpisodeSelect={onEpisodeSelect}
      fillHeight={fillHeight}
    />
  );
}

export default function TitleModal({ item, startWatching, resume = null, origin, onClosed }) {
  const dialogRef = useRef(null);
  const scrollerRef = useRef(null);
  const [phase, setPhase] = useState("entering"); // entering -> open -> closing
  const [isWatching, setIsWatching] = useState(startWatching);
  const [activeSeason, setActiveSeason] = useState(resume?.season ?? null);
  const [activeEpisode, setActiveEpisode] = useState(resume?.episode ?? 1);
  const { title, isLoading, failed } = useTitleSummary(item);
  const titleRef = useMemo(() => toTitleRef(title), [title]);
  const canWatch = !title.isUnreleased;

  const isSeries = title.mediaType === "tv";
  const firstSeason = title.seasons[0]?.season_number ?? null;
  // A series without listed seasons still plays from season 1 once loading ends.
  const season = activeSeason ?? firstSeason ?? (isLoading ? null : 1);
  const episodesReady = !isSeries || season !== null;
  const showPlayer = canWatch && isWatching && episodesReady;

  // Open as a modal, growing from the clicked card.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
    if (origin) {
      dialog.style.setProperty("--origin-x", `${origin.x - dialog.offsetLeft}px`);
      dialog.style.setProperty("--origin-y", `${origin.y - dialog.offsetTop}px`);
    }
    const frame = requestAnimationFrame(() => setPhase("open"));
    return () => cancelAnimationFrame(frame);
  }, [origin]);

  // Unmount once the close animation has played.
  useEffect(() => {
    if (phase !== "closing") return;
    const timer = setTimeout(onClosed, CLOSE_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [phase, onClosed]);

  function requestClose() {
    setPhase("closing");
  }

  function handleCancel(event) {
    event.preventDefault(); // keep the dialog open until our close animation has played
    requestClose();
  }

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) requestClose();
  }

  function selectEpisode(episodeNumber) {
    setActiveEpisode(episodeNumber);
    setIsWatching(true);
    scrollerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function selectSeason(seasonNumber) {
    setActiveSeason(seasonNumber);
    setActiveEpisode(1);
  }

  const backdropUrl = imageUrl(title.backdropPath, "w1280");
  // A series being watched gets the theatre layout: player and episodes side by side.
  const isTheatre = showPlayer && isSeries && title.seasons.length > 0;
  const player = (
    <EmbedPlayer
      key={`${season}:${activeEpisode}`}
      mediaType={title.mediaType}
      tmdbId={title.id}
      title={title.title}
      season={isSeries ? season : undefined}
      episode={isSeries ? activeEpisode : undefined}
      posterUrl={backdropUrl}
      autoStart
      titleRef={titleRef}
      runtimeSeconds={(title.runtimeMinutes ?? 0) * 60}
    />
  );

  return (
    <dialog
      ref={dialogRef}
      className="title-modal"
      data-state={phase}
      data-layout={isTheatre ? "theatre" : undefined}
      aria-labelledby="title-modal-heading"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div ref={scrollerRef} className="title-modal-scroller">
        <div className="relative">
          {showPlayer ? (
            <div className="p-4 pb-0 pt-14 sm:p-6 sm:pb-0 sm:pt-16">
              {isTheatre ? (
                <TheatreLayout
                  player={player}
                  episodes={
                    <Episodes
                      title={title}
                      activeSeason={season}
                      onSeasonChange={selectSeason}
                      activeEpisode={activeEpisode}
                      onEpisodeSelect={selectEpisode}
                      fillHeight
                    />
                  }
                />
              ) : (
                player
              )}
            </div>
          ) : (
            <div className="relative aspect-video w-full">
              <TrailerBackdrop
                key={title.trailerKey ?? "no-trailer"}
                backdropUrl={backdropUrl}
                alt={title.title}
                trailerKey={title.trailerKey}
                playAfterMs={TRAILER_DELAY_MS}
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#252528] via-transparent to-black/30" />
            </div>
          )}

          <button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            className="absolute right-3 top-3 z-30 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/75 sm:right-4 sm:top-4"
          >
            <CloseIcon />
          </button>
        </div>

        <div className={`px-5 pb-8 sm:px-8 ${showPlayer ? "pt-5" : "-mt-16 relative z-10"}`}>
          <h2 id="title-modal-heading" className="text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
            {title.title}
          </h2>
          <div className="mt-2">
            <MetaLine title={title} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!canWatch ? (
              <span className="inline-flex items-center rounded-full bg-white px-6 py-2 text-sm font-bold text-black">
                {title.releaseLabel}
              </span>
            ) : showPlayer ? (
              <button
                type="button"
                onClick={() => setIsWatching(false)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/15 px-5 py-2 text-sm font-semibold transition hover:bg-white/25"
              >
                Back to trailer
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsWatching(true)}
                disabled={!episodesReady}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-2 text-sm font-bold text-black transition hover:bg-white/85 active:scale-[0.97] disabled:cursor-wait disabled:opacity-60"
              >
                <PlayIcon className="size-4" /> Watch
              </button>
            )}
            <Link
              href={title.href}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2 text-sm font-semibold transition hover:bg-white/25 active:scale-[0.97]"
            >
              <InfoIcon className="size-4" /> More Info
            </Link>
            <WatchlistButton titleRef={titleRef} />
          </div>

          {title.overview && (
            <p className="mt-5 max-w-prose text-sm leading-relaxed text-gray-300">{title.overview}</p>
          )}
          {title.credit && (
            <p className="mt-3 text-sm text-gray-400">
              {title.credit.label} <span className="text-gray-200">{title.credit.name}</span>
            </p>
          )}

          {failed && (
            <p className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-sm text-gray-300">
              Could not load the full details. You can still open the title&apos;s page.
            </p>
          )}

          <div className="mt-8 space-y-8">
            {isSeries && canWatch && season !== null && !isTheatre && (
              <Episodes
                title={title}
                activeSeason={season}
                onSeasonChange={selectSeason}
                activeEpisode={activeEpisode}
                onEpisodeSelect={selectEpisode}
              />
            )}
            {isLoading ? (
              <div className="h-20 animate-pulse rounded-xl bg-white/5" aria-hidden="true" />
            ) : (
              <CastList cast={title.cast} />
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
