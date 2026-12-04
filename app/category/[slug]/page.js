// app/category/[slug]/page.js
import { notFound } from "next/navigation";
import MovieCard from "@/components/MovieCard";
import { categories, getMovies } from "@/lib/tmdb";

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const name = categories[slug];

  if (!name) notFound(); // e.g. /category/banana

  const movies = await getMovies(slug);

  return (
    <main className="px-6 pt-28 md:px-12">
      <h1 className="mb-6 text-3xl font-bold">{name}</h1>
      <div className="flex flex-wrap gap-4">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </main>
  );
}
