// app/page.js
import ContinueWatching from "@/components/ContinueWatching";
import HeroCarousel from "@/components/HeroCarousel";
import MovieRow from "@/components/MovieRow";
import MyList from "@/components/MyList";
import PickedForYou from "@/components/PickedForYou";
import { toHeroItem } from "@/lib/titleSummary";
import { getFeaturedMovies, getGenreMovies, getMovies, getTrending, getTrendingTV, getUpcomingTV } from "@/lib/tmdb";

const ADVENTURE_GENRE_ID = 12;
const TOP_TEN = 10;
const FEATURE_ROW_SIZE = 9;

export default async function Home() {
  const [featured, trending, trendingTV, upcomingTV, topRated, popular, upcoming, nowPlaying, adventure] = await Promise.all([
    getFeaturedMovies(6),
    getTrending(),
    getTrendingTV(),
    getUpcomingTV(),
    getMovies("top_rated"),
    getMovies("popular"),
    getMovies("upcoming"),
    getMovies("now_playing"),
    getGenreMovies(ADVENTURE_GENRE_ID),
  ]);

  return (
    <main>
      <HeroCarousel movies={featured.map(toHeroItem)} />

      <div className="relative -mt-6">
        <ContinueWatching />
        <MyList />
        <PickedForYou />
        <MovieRow title="Must-See Hits" href="/category/top_rated" movies={topRated} />
        <MovieRow title="Trending TV Shows" href="/tv" movies={trendingTV} />
        <MovieRow title="Top 10 on Synox" movies={trending.slice(0, TOP_TEN)} variant="ranked" />
        <MovieRow title="Top 10 Adventure" movies={adventure.slice(0, TOP_TEN)} variant="ranked" />
        <MovieRow title="Your Next Watch" movies={popular.filter((m) => m.backdrop_path).slice(0, FEATURE_ROW_SIZE)} variant="feature" />
        <MovieRow title="Coming Soon" href="/category/upcoming" movies={upcoming} />
        <MovieRow title="Coming Soon to TV" href="/tv" movies={upcomingTV} />
        <MovieRow title="In Theaters Now" href="/category/now_playing" movies={nowPlaying} />
        <MovieRow
          title="Make It a Movie Night"
          movies={topRated.filter((m) => m.backdrop_path).slice(0, FEATURE_ROW_SIZE)}
          variant="feature"
        />
        <MovieRow title="Popular" href="/category/popular" movies={popular} />
      </div>
    </main>
  );
}
