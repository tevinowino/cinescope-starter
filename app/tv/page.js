// app/tv/page.js
import { Suspense } from "react";
import MovieRow from "@/components/MovieRow";
import TitleBrowser from "@/components/TitleBrowser";
import { getTrendingTV, getTVShows, getUpcomingTV } from "@/lib/tmdb";

async function TVShelves() {
  const [trending, popular, topRated, onTheAir, upcoming] = await Promise.all([
    getTrendingTV(),
    getTVShows("popular"),
    getTVShows("top_rated"),
    getTVShows("on_the_air"),
    getUpcomingTV(),
  ]);

  return (
    <>
      <MovieRow title="Trending TV This Week" movies={trending} />
      <MovieRow title="Popular TV" movies={popular} />
      <MovieRow title="Top Rated TV" movies={topRated} />
      <MovieRow title="On The Air" movies={onTheAir} />
      <MovieRow title="Coming Soon" movies={upcoming} />
    </>
  );
}

export default function TVBrowsePage({ searchParams }) {
  return (
    <main className="pb-16 pt-28">
      <div className="mb-6 px-6 md:px-12">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">TV Shows</h1>
        <p className="mt-2 text-sm text-gray-400">
          Pick any series to browse seasons, switch episodes, and stream across embed providers.
        </p>
      </div>

      <Suspense fallback={<p className="px-6 text-sm text-gray-400 md:px-12">Loading...</p>}>
        <TitleBrowser basePath="/tv" type="tv" searchParamsPromise={searchParams}>
          <TVShelves />
        </TitleBrowser>
      </Suspense>
    </main>
  );
}
