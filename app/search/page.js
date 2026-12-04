// app/search/page.js
import MovieCard from "@/components/MovieCard";
import { searchMovies } from "@/lib/tmdb";

export default async function SearchPage({ searchParams }) {
  const { q } = await searchParams;
  const movies = q ? await searchMovies(q) : [];

  return (
    <main className="px-6 pt-28 md:px-12">
      <h1 className="mb-6 text-2xl font-bold">
        {q ? `Results for "${q}"` : "Type a movie name in the search box"}
      </h1>

      {q && movies.length === 0 && <p className="text-gray-400">No movies found.</p>}

      <div className="flex flex-wrap gap-4">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </main>
  );
}
