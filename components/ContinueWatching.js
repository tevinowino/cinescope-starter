"use client";

// components/ContinueWatching.js
//
// "Continue Watching": titles the visitor started and has not finished, most
// recent first, each with a progress bar. Clicking resumes in the pop-up -
// for a series, at the episode they were on. Renders nothing until they have
// watched something.
import { useMemo } from "react";
import MovieRow from "./MovieRow";
import useLibrary from "./useLibrary";
import { formatRuntime } from "@/lib/format";
import { itemFromRef, toTitleRef, selectContinueWatching } from "@/lib/library";

function progressFraction(record) {
  return record.durationSeconds > 0 ? record.positionSeconds / record.durationSeconds : 0.05;
}

// "42m left" / "1h 5m left"; the series episode when known; null if the length is unknown.
function remainingCaption(record) {
  const minutesLeft = Math.ceil((record.durationSeconds - record.positionSeconds) / 60);
  const left = record.durationSeconds > 0 && minutesLeft > 0 ? `${formatRuntime(minutesLeft)} left` : null;
  const episode = record.season && record.episode ? `S${record.season} E${record.episode}` : null;
  return [episode, left].filter(Boolean).join(" · ") || null;
}

export default function ContinueWatching() {
  const { library, removeProgress } = useLibrary();
  const movies = useMemo(
    () =>
      selectContinueWatching(library)
        .filter((record) => record.backdropPath)
        .map((record) => ({
          ...itemFromRef(record),
          progress: progressFraction(record),
          caption: remainingCaption(record),
          resume: { season: record.season, episode: record.episode },
        })),
    [library]
  );

  return (
    <MovieRow
      title="Continue Watching"
      movies={movies}
      variant="feature"
      cardProps={(movie) => ({
        progress: movie.progress,
        caption: movie.caption,
        resume: movie.resume,
        onRemove: () => removeProgress(toTitleRef(movie)),
      })}
    />
  );
}
