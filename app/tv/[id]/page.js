// app/tv/[id]/page.js
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import CastShelf from "@/components/CastShelf";
import { PlayIcon } from "@/components/icons";
import EpisodeBrowser from "@/components/EpisodeBrowser";
import MovieRow from "@/components/MovieRow";
import TrailerBackdrop from "@/components/TrailerBackdrop";
import VideoShelf from "@/components/VideoShelf";
import WatchlistButton from "@/components/WatchlistButton";
import { comingSoonLabel, formatMetaLine, formatRuntime, genreNamesOf, releaseYear } from "@/lib/format";
import { toTitleRef } from "@/lib/library";
import { getTVSeason, getTVShow, imageUrl } from "@/lib/tmdb";

function InfoItem({ label, children }) {
  if (!children) return null;
  return (
    <div className="mb-5">
      <dt className="text-xs font-semibold text-gray-300">{label}</dt>
      <dd className="mt-1 text-sm text-gray-400">{children}</dd>
    </div>
  );
}

function parsePositiveInt(value) {
  return /^\d+$/.test(String(value)) && Number(value) > 0 ? Number(value) : null;
}

async function EpisodeWatchSection({ show, searchParamsPromise }) {
  const query = await searchParamsPromise;
  const fallbackSeason = show.seasons[0]?.season_number ?? 1;
  const requestedSeason = parsePositiveInt(query?.season);
  const initialSeasonNumber = show.seasons.some((s) => s.season_number === requestedSeason)
    ? requestedSeason
    : fallbackSeason;
  const initialEpisodeNumber = parsePositiveInt(query?.episode) ?? 1;

  const seasonData = show.seasons.length > 0 ? await getTVSeason(show.id, initialSeasonNumber) : null;

  return (
    <EpisodeBrowser
      showId={show.id}
      showTitle={show.name}
      seasons={show.seasons}
      initialSeasonNumber={initialSeasonNumber}
      initialEpisodes={seasonData?.episodes ?? []}
      initialEpisodeNumber={initialEpisodeNumber}
      posterUrl={imageUrl(show.backdrop_path, "w1280")}
    />
  );
}

function PlayerSkeleton() {
  return (
    <div className="space-y-4">
      <div className="aspect-video w-full animate-pulse rounded-xl border border-white/10 bg-white/5" />
      <div className="h-44 animate-pulse rounded-xl border border-white/10 bg-white/5" />
    </div>
  );
}

export default async function TVShowPage({ params, searchParams }) {
  const { id } = await params;
  const show = await getTVShow(id);

  if (!show) notFound();

  const trailer = show.trailers[0];
  const titleRef = toTitleRef(show);
  const episodeRuntime = formatRuntime(show.episode_run_time?.[0]);
  const genres = genreNamesOf(show);
  const starring = show.cast.slice(0, 3).map((person) => person.name).join(", ");
  const countries = show.production_countries?.map((country) => country.name).join(", ");
  const originalLanguage = show.spoken_languages?.find(
    (language) => language.iso_639_1 === show.original_language
  )?.english_name;
  const spokenLanguages = show.spoken_languages?.map((language) => language.english_name).join(", ");

  return (
    <main>
      <section className="relative h-[80svh] min-h-[30rem] w-full">
        <TrailerBackdrop
          backdropUrl={imageUrl(show.backdrop_path, "w1280")}
          alt={show.name}
          trailerKey={trailer?.key}
          priority
        />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-surface via-black/10 to-black/40" />

        <div className="absolute inset-x-6 bottom-10 flex flex-wrap items-end justify-between gap-6 md:inset-x-12">
          <div className="max-w-xl">
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">{show.name}</h1>
            <p className="mt-3 text-sm font-semibold">
              {formatMetaLine(show, 3)}
              {show.certification && (
                <span className="ml-2 rounded border border-white/40 px-1 text-xs font-normal text-gray-300">
                  {show.certification}
                </span>
              )}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-gray-200">
              {show.overview}{" "}
              <a href="#about" className="font-semibold text-white underline-offset-4 hover:underline">
                more
              </a>
            </p>
            <p className="mt-2 text-xs text-gray-300">
              {[
                releaseYear(show),
                show.number_of_seasons ? `${show.number_of_seasons} Seasons` : null,
                episodeRuntime ? `${episodeRuntime} / ep` : null,
                `${show.vote_average.toFixed(1)} on TMDB`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {show.is_unreleased ? (
                <span className="inline-flex items-center rounded-full bg-white px-7 py-2 text-sm font-bold text-black">
                  {comingSoonLabel(show)}
                </span>
              ) : (
              <a
                  href="#watch"
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-2 text-sm font-bold text-white transition hover:bg-sky-600"
                >
                  <PlayIcon className="size-4" /> Watch Episodes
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
            {show.creator && (
              <p>
                <span className="text-gray-400">Created by</span> {show.creator}
              </p>
            )}
          </div>
        </div>
      </section>

      {!show.is_unreleased && (
        <section id="watch" className="px-6 pt-8 md:px-12">
          <Suspense fallback={<PlayerSkeleton />}>
          <EpisodeWatchSection show={show} searchParamsPromise={searchParams} />
        </Suspense>
        </section>
      )}

      <div className="px-6 pt-10 md:px-12">
        <VideoShelf title="Trailers" videos={show.trailers} />
        <VideoShelf title="Bonus Content" videos={show.bonusVideos} />
      </div>

      <MovieRow title="Related Series" movies={show.related} />

      <div className="px-6 md:px-12">
        {show.watchOption && (
          <section className="mb-10">
            <h2 className="mb-3 text-xl font-bold">How to Watch</h2>
            <div className="flex w-full max-w-sm items-center gap-4 rounded-xl bg-white/10 p-3">
              {show.watchOption.logoUrl && (
                <Image
                  src={show.watchOption.logoUrl}
                  alt=""
                  width={48}
                  height={48}
                  className="rounded-lg"
                />
              )}
              <div>
                <p className="text-sm font-bold">{show.watchOption.name}</p>
                <p className="text-xs text-gray-400">{show.watchOption.offerLabel}</p>
              </div>
            </div>
          </section>
        )}

        <CastShelf cast={show.cast} />
      </div>

      <section id="about" className="mt-6 bg-white/5 px-6 py-10 md:px-12">
        <h2 className="mb-3 text-xl font-bold">About</h2>
        <div className="mb-8 max-w-sm rounded-xl bg-white/10 p-5">
          <h3 className="font-bold">{show.name}</h3>
          {genres[0] && <p className="mt-1 text-[10px] font-semibold uppercase text-gray-400">{genres[0]}</p>}
          <p className="mt-2 text-sm text-gray-300">{show.overview}</p>
        </div>

        <dl className="grid gap-x-10 md:grid-cols-3">
          <div>
            <h3 className="mb-4 text-lg font-bold">Information</h3>
            <InfoItem label="First Aired">{show.first_air_date?.slice(0, 4)}</InfoItem>
            <InfoItem label="Seasons">{show.number_of_seasons}</InfoItem>
            <InfoItem label="Episodes">{show.number_of_episodes}</InfoItem>
            <InfoItem label="Rated">{show.certification}</InfoItem>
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
              {show.production_companies?.map((company) => company.name).join(", ")}
            </InfoItem>
          </div>
        </dl>

        <Link href="/tv" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
          Back to TV Shows
        </Link>
      </section>
    </main>
  );
}
