"use client";

// components/EpisodePanel.js
//
// Season picker plus the episodes of the chosen season. Purely presentational:
// the caller owns the data (see useSeasonEpisodes) and which episode plays.
// `fillHeight` makes the panel fill its parent and scroll the list itself, for
// the side column next to the player; otherwise it flows at its natural height.
import EpisodeList, { EpisodeListSkeleton } from "./EpisodeList";
import SeasonPicker from "./SeasonPicker";

export default function EpisodePanel({
  seasons,
  activeSeason,
  onSeasonChange,
  episodes,
  isLoading,
  error,
  retry,
  activeEpisode,
  onEpisodeSelect,
  fillHeight = false,
}) {
  return (
    <section aria-label="Episodes" className={fillHeight ? "flex h-full min-h-0 flex-col" : undefined}>
      <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
        <h3 className="text-base font-bold">Episodes</h3>
        <SeasonPicker seasons={seasons} value={activeSeason} onChange={onSeasonChange} />
      </div>
      <div className={fillHeight ? "no-scrollbar min-h-0 flex-1 overflow-y-auto rounded-xl" : undefined}>
        {error ? (
          <p className="flex items-center justify-between gap-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
            <button type="button" onClick={retry} className="font-semibold underline underline-offset-4">
              Try again
            </button>
          </p>
        ) : isLoading ? (
          <EpisodeListSkeleton />
        ) : episodes.length === 0 ? (
          <p className="text-sm text-gray-400">No episodes listed for this season yet.</p>
        ) : (
          <EpisodeList episodes={episodes} activeEpisode={activeEpisode} onSelect={onEpisodeSelect} />
        )}
      </div>
    </section>
  );
}
