// app/movie/[id]/page.js
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import CastShelf from "@/components/CastShelf";
import { PlayIcon } from "@/components/icons";
import EmbedPlayer from "@/components/EmbedPlayer";
import MovieRow from "@/components/MovieRow";
import TrailerBackdrop from "@/components/TrailerBackdrop";
import VideoShelf from "@/components/VideoShelf";
import WatchlistButton from "@/components/WatchlistButton";
import { comingSoonLabel, formatMetaLine, formatRuntime, genreNamesOf, releaseYear } from "@/lib/format";
import { toTitleRef } from "@/lib/library";
import { getMovie, imageUrl } from "@/lib/tmdb";

function InfoItem({ label, children }) {
  if (!children) return null;
  return (
    <div className="mb-5">
      <dt className="text-xs font-semibold text-gray-300">{label}</dt>
      <dd className="mt-1 text-sm text-gray-400">{children}</dd>
    </div>
  );
}

export default async function MoviePage({ params }) {
  const { id } = await params;
  const movie = await getMovie(id);

  if (!movie) notFound();

  const trailer = movie.trailers[0];
  const titleRef = toTitleRef(movie);
  const runtime = formatRuntime(movie.runtime);
  const genres = genreNamesOf(movie);
  const starring = movie.cast.slice(0, 3).map((person) => person.name).join(", ");
  const countries = movie.production_countries?.map((country) => country.name).join(", ");
  const originalLanguage = movie.spoken_languages?.find(
    (language) => language.iso_639_1 === movie.original_language
  )?.english_name;
  const spokenLanguages = movie.spoken_languages?.map((language) => language.english_name).join(", ");

  return (
    <main>
      <section className="relative h-[80svh] min-h-[30rem] w-full">
        <TrailerBackdrop
          backdropUrl={imageUrl(movie.backdrop_path, "w1280")}
          alt={movie.title}
          trailerKey={trailer?.key}
          priority
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-surface via-black/10 to-black/40" />

        <div className="absolute inset-x-6 bottom-10 flex flex-wrap items-end justify-between gap-6 md:inset-x-12">
          <div className="max-w-xl">
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">{movie.title}</h1>
            <p className="mt-3 text-sm font-semibold">
              {formatMetaLine(movie, 3)}
              {movie.certification && (
                <span className="ml-2 rounded border border-white/40 px-1 text-xs font-normal text-gray-300">
                  {movie.certification}
                </span>
              )}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-gray-200">
              {movie.overview}{" "}
              <a href="#about" className="font-semibold text-white underline-offset-4 hover:underline">
                more
              </a>
            </p>
            <p className="mt-2 text-xs text-gray-300">{[releaseYear(movie), runtime, `${movie.vote_average.toFixed(1)} on TMDB`].filter(Boolean).join(" · ")}</p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {movie.is_unreleased ? (
                <span className="inline-flex items-center rounded-full bg-white px-7 py-2 text-sm font-bold text-black">
                  {comingSoonLabel(movie)}
                </span>
              ) : (
              <a
                  href="#watch"
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-2 text-sm font-bold text-white transition hover:bg-sky-600"
                >
                  <PlayIcon className="size-4" /> Watch Movie
                </a>
              )}
              <WatchlistButton titleRef={titleRef} />
              {trailer ? (
                <a
                  href={trailer.watchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-2 text-sm font-bold text-black transition hover:bg-white/80"
                >
                  <PlayIcon className="size-4" /> Play Trailer
                </a>
              ) : (
                <span className="inline-block rounded-full bg-white/25 px-7 py-2 text-sm font-bold text-white/60">
                  No Trailer Yet
                </span>
              )}
            </div>
          </div>

          <div className="text-xs leading-relaxed text-gray-300 md:text-right">
            {starring && (
              <p>
                <span className="text-gray-400">Starring</span> {starring}
              </p>
            )}
            {movie.director && (
              <p>
                <span className="text-gray-400">Director</span> {movie.director}
              </p>
            )}
          </div>
        </div>
      </section>

      {!movie.is_unreleased && (
        <section id="watch" className="px-6 pt-8 md:px-12">
          <EmbedPlayer
          mediaType="movie"
          tmdbId={movie.id}
          title={movie.title}
          posterUrl={imageUrl(movie.backdrop_path, "w1280")}
        titleRef={titleRef}
            runtimeSeconds={(movie.runtime ?? 0) * 60}
          />
        </section>
      )}

      <div className="px-6 pt-10 md:px-12">
        <VideoShelf title="Trailers" videos={movie.trailers} />
        <VideoShelf title="Bonus Content" videos={movie.bonusVideos} />
      </div>

      <MovieRow title="Related" movies={movie.related} />

      <div className="px-6 md:px-12">
        {movie.watchOption && (
          <section className="mb-10">
            <h2 className="mb-3 text-xl font-bold">How to Watch</h2>
            <div className="flex w-full max-w-sm items-center gap-4 rounded-xl bg-white/10 p-3">
              {movie.watchOption.logoUrl && (
                <Image
                  src={movie.watchOption.logoUrl}
                  alt=""
                  width={48}
                  height={48}
                  className="rounded-lg"
                />
              )}
              <div>
                <p className="text-sm font-bold">{movie.watchOption.name}</p>
                <p className="text-xs text-gray-400">{movie.watchOption.offerLabel}</p>
              </div>
            </div>
          </section>
        )}

        <CastShelf cast={movie.cast} />
      </div>

      <section id="about" className="mt-6 bg-white/5 px-6 py-10 md:px-12">
        <h2 className="mb-3 text-xl font-bold">About</h2>
        <div className="mb-8 max-w-sm rounded-xl bg-white/10 p-5">
          <h3 className="font-bold">{movie.title}</h3>
          {genres[0] && <p className="mt-1 text-[10px] font-semibold uppercase text-gray-400">{genres[0]}</p>}
          <p className="mt-2 text-sm text-gray-300">{movie.overview}</p>
        </div>

        <dl className="grid gap-x-10 md:grid-cols-3">
          <div>
            <h3 className="mb-4 text-lg font-bold">Information</h3>
            <InfoItem label="Released">{movie.release_date?.slice(0, 4)}</InfoItem>
            <InfoItem label="Run Time">{runtime}</InfoItem>
            <InfoItem label="Rated">{movie.certification}</InfoItem>
            <InfoItem label="Regions of Origin">{countries}</InfoItem>
          </div>
          <div>
            <h3 className="mb-4 text-lg font-bold">Languages</h3>
            <InfoItem label="Original Audio">{originalLanguage}</InfoItem>
            <InfoItem label="Spoken Languages">{spokenLanguages}</InfoItem>
          </div>
          <div>
            <h3 className="mb-4 text-lg font-bold">Genres</h3>
            <InfoItem label="Genres">{genres.join(", ")}</InfoItem>
            <InfoItem label="Production">
              {movie.production_companies?.map((company) => company.name).join(", ")}
            </InfoItem>
          </div>
        </dl>

        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
          Back to Home
        </Link>
      </section>
    </main>
  );
}
