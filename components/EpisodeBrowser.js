"use client";

// components/EpisodeBrowser.js
//
// Series watch area: the player (two thirds) beside a season picker and the
// episode list (one third). Picking an episode starts playing it immediately.
import { useState } from "react";
import EmbedPlayer from "./EmbedPlayer";
import EpisodePanel from "./EpisodePanel";
import TheatreLayout from "./TheatreLayout";
import useSeasonEpisodes from "./useSeasonEpisodes";

function syncUrl(seasonNumber, episodeNumber) {
  const url = new URL(window.location.href);
  url.searchParams.set("season", String(seasonNumber));
  url.searchParams.set("episode", String(episodeNumber));
  window.history.replaceState({}, "", url.toString());
}

export default function EpisodeBrowser({
  showId,
  showTitle,
  seasons,
  initialSeasonNumber,
  initialEpisodes,
  initialEpisodeNumber = 1,
  posterUrl = null,
}) {
  const [activeSeason, setActiveSeason] = useState(initialSeasonNumber);
  const [activeEpisode, setActiveEpisode] = useState(initialEpisodeNumber);
  const [hasPickedEpisode, setHasPickedEpisode] = useState(false);
  const { episodes, isLoading, error, retry } = useSeasonEpisodes(showId, activeSeason, initialEpisodes);

  if (seasons.length === 0) {
    return <p className="rounded-xl bg-white/5 p-6 text-sm text-gray-400">No seasons available for this series yet.</p>;
  }

  const currentEpisode = episodes.find((episode) => episode.episode_number === activeEpisode) ?? episodes[0] ?? null;
  const currentEpisodeNumber = currentEpisode?.episode_number ?? activeEpisode;

  function selectSeason(seasonNumber) {
    setActiveSeason(seasonNumber);
    setActiveEpisode(1);
    syncUrl(seasonNumber, 1);
  }

  function selectEpisode(episodeNumber) {
    setActiveEpisode(episodeNumber);
    setHasPickedEpisode(true);
    syncUrl(activeSeason, episodeNumber);
  }

  return (
    <TheatreLayout
      player={
        <EmbedPlayer
          key={`${activeSeason}:${currentEpisodeNumber}:${hasPickedEpisode}`}
          mediaType="tv"
          tmdbId={showId}
          title={showTitle}
          season={activeSeason}
          episode={currentEpisodeNumber}
          episodeTitle={currentEpisode?.name}
          posterUrl={posterUrl}
          autoStart={hasPickedEpisode}
        />
      }
      episodes={
        <EpisodePanel
          seasons={seasons}
          activeSeason={activeSeason}
          onSeasonChange={selectSeason}
          episodes={episodes}
          isLoading={isLoading}
          error={error}
          retry={retry}
          activeEpisode={currentEpisodeNumber}
          onEpisodeSelect={selectEpisode}
          fillHeight
        />
      }
    />
  );
}
