"use client";

// components/HeroCarousel.js
//
// The home page hero: one featured movie at a time over a backdrop that turns
// into its trailer after 4 seconds. When a trailer ends the hero moves on to
// the next movie (wrapping round), showing its poster for 4 seconds before its
// trailer plays. Dots at the bottom switch movies; the delay restarts for every
// movie. Watch and the info button open the
// title pop-up rather than a new page.
//
// `movies` are full details from getFeaturedMovies (they carry `trailers`).
import { useCallback, useState } from "react";
import TitleTrigger from "./TitleTrigger";
import TrailerBackdrop from "./TrailerBackdrop";
import { InfoIcon, PlayIcon } from "./icons";
import { formatMetaLine } from "@/lib/format";
import { imageUrl } from "@/lib/images";

export default function HeroCarousel({ movies }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const advanceToNextMovie = useCallback(
    () => setActiveIndex((index) => (index + 1) % movies.length),
    [movies.length]
  );
  const movie = movies[activeIndex];
  if (!movie) return null;

  const trailer = movie.trailers[0];

  return (
    <section aria-label="Featured" className="relative h-[85svh] min-h-[32rem] w-full">
      <TrailerBackdrop
        key={movie.id}
        backdropUrl={imageUrl(movie.backdrop_path, "w1280")}
        alt={movie.title}
        trailerKey={trailer?.key}
        priority
        onEnded={movies.length > 1 ? advanceToNextMovie : null}
      />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-surface via-transparent to-black/50" />

      <div className="absolute bottom-24 left-6 right-6 max-w-xl md:left-12">
        <h1 className="text-4xl font-bold tracking-tight md:text-6xl">{movie.title}</h1>
        <p className="mt-3 text-sm font-medium">{formatMetaLine(movie, 3)}</p>
        <p className="mt-1 line-clamp-1 text-sm text-gray-300">{movie.tagline || movie.overview}</p>

        <div className="mt-5 flex items-center gap-3">
          <TitleTrigger
            item={movie}
            watch
            aria-label={`Watch ${movie.title}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-2.5 text-sm font-bold text-black transition hover:bg-white/85 active:scale-[0.97]"
          >
            <PlayIcon className="size-4" /> Watch
          </TitleTrigger>
          <TitleTrigger
            item={movie}
            aria-label={`Details for ${movie.title}`}
            className="flex size-10 items-center justify-center rounded-full bg-white/20 backdrop-blur transition hover:bg-white/35 active:scale-[0.95]"
          >
            <InfoIcon />
          </TitleTrigger>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-1">
        {movies.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={`Show ${slide.title}`}
            aria-current={index === activeIndex}
            className="group flex h-6 w-5 cursor-pointer items-center justify-center"
          >
            <span
              className={`size-1.5 rounded-full transition ${
                index === activeIndex ? "bg-white" : "bg-white/40 group-hover:bg-white/70"
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
