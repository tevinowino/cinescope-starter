// app/page.js
import Image from "next/image";
import Link from "next/link";
import MovieRow from "@/components/MovieRow";
import { getTrending, getMovies, imageUrl } from "@/lib/tmdb";

export default async function Home() {
  const trending = await getTrending();
  const popular = await getMovies("popular");
  const topRated = await getMovies("top_rated");
  const upcoming = await getMovies("upcoming");

  const hero = trending[0]; // the first trending movie
  const backdrop = hero ? imageUrl(hero.backdrop_path, "original") : null;

  return (
    <main>
      {hero && (
        <div className="relative h-[75vh] bg-linear-to-br from-red-950 via-neutral-900 to-black">
          {backdrop && (
            <Image src={backdrop} alt={hero.title} fill priority className="object-cover" />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-[#141414] via-transparent to-black/60" />
          <div className="absolute bottom-20 left-6 right-6 max-w-xl md:left-12">
            <h1 className="text-4xl font-black md:text-6xl">{hero.title}</h1>
            <p className="mt-4 line-clamp-3 text-gray-200">{hero.overview}</p>
            <Link
              href={`/movie/${hero.id}`}
              className="mt-6 inline-block rounded bg-white px-6 py-2 font-bold text-black hover:bg-white/80"
            >
              More Info
            </Link>
          </div>
        </div>
      )}

      <div className="relative -mt-12">
        <MovieRow title="Trending Now" movies={trending} />
        <MovieRow title="Popular" movies={popular} />
        <MovieRow title="Top Rated" movies={topRated} />
        <MovieRow title="Coming Soon" movies={upcoming} />
      </div>
    </main>
  );
}
