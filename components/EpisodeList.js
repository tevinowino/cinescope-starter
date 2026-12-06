"use client";

// components/EpisodeList.js
//
// The episodes of one season as a flat list: still, number, title, runtime and
// a two-line synopsis (hidden on phones). Rows are separated by hairlines, not nested cards.
// Calls `onSelect(episodeNumber)` when a row is chosen; `activeEpisode` is
// marked as playing.
import Image from "next/image";
import { formatRuntime } from "@/lib/format";
import { imageUrl } from "@/lib/images";

function EpisodeRow({ episode, isActive, onSelect }) {
  const still = imageUrl(episode.still_path, "w300");
  const runtime = formatRuntime(episode.runtime);
  const name = episode.name || `Episode ${episode.episode_number}`;

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(episode.episode_number)}
        aria-current={isActive ? "true" : undefined}
        className={`flex w-full cursor-pointer gap-4 px-3 py-3 text-left transition-colors ${
          isActive ? "bg-white/10" : "hover:bg-white/5"
        }`}
      >
        <span className="relative aspect-video w-28 shrink-0 self-start overflow-hidden rounded-lg bg-neutral-800">
          {still && <Image src={still} alt="" fill sizes="112px" className="object-cover" />}
        </span>
        <span className="min-w-0 flex-1 py-0.5">
          <span className="flex items-baseline gap-2">
            <span className="text-sm tabular-nums text-gray-400">{episode.episode_number}</span>
            <span className="truncate text-sm font-semibold">{name}</span>
          </span>
          <span className="mt-0.5 block text-xs text-gray-400">
            {[runtime, isActive ? "Now playing" : null].filter(Boolean).join(" · ")}
          </span>
          {episode.overview && (
            <span className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-400 max-sm:hidden">
              {episode.overview}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

export default function EpisodeList({ episodes, activeEpisode, onSelect }) {
  return (
    <ul className="divide-y divide-white/10 overflow-hidden rounded-xl bg-white/5">
      {episodes.map((episode) => (
        <EpisodeRow
          key={episode.id ?? episode.episode_number}
          episode={episode}
          isActive={episode.episode_number === activeEpisode}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}

export function EpisodeListSkeleton() {
  return (
    <div className="space-y-px overflow-hidden rounded-xl bg-white/5" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex gap-4 px-3 py-3">
          <div className="aspect-video w-28 animate-pulse rounded-lg bg-white/10" />
          <div className="flex-1 space-y-2 py-1">
            <div className="h-3 w-1/2 animate-pulse rounded bg-white/10" />
            <div className="h-3 w-3/4 animate-pulse rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
