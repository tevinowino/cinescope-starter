// components/MovieRow.js
import MovieCard from "./MovieCard";

export default function MovieRow({ title, movies }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 px-6 text-xl font-bold md:px-12">{title}</h2>
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-6 py-2 md:px-12">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
