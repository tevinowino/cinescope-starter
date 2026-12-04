// app/movie/[id]/page.js
import Image from "next/image";
import { notFound } from "next/navigation";
import { getMovie, imageUrl } from "@/lib/tmdb";

export default async function MoviePage({ params }) {
  const { id } = await params;
  const movie = await getMovie(id);

  if (!movie) notFound();

  const backdrop = imageUrl(movie.backdrop_path, "original");
  const year = movie.release_date?.slice(0, 4);
  const genres = movie.genres.map((genre) => genre.name).join(", ");
  const cast = movie.credits.cast.slice(0, 6).map((person) => person.name).join(", ");
  const trailer = movie.videos.results.find(
    (video) => video.site === "YouTube" && video.type === "Trailer"
  );

  return (
    <main>
      <div className="relative h-[60vh] bg-linear-to-br from-red-950 via-neutral-900 to-black">
        {backdrop && (
          <Image src={backdrop} alt={movie.title} fill priority className="object-cover" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-[#141414] to-black/30" />
      </div>

      <div className="relative -mt-40 max-w-3xl px-6 md:px-12">
        <h1 className="text-4xl font-black md:text-5xl">{movie.title}</h1>

        <p className="mt-3 flex gap-4 text-gray-300">
          <span className="font-bold text-green-500">{movie.vote_average.toFixed(1)} / 10</span>
          <span>{year}</span>
          <span>{movie.runtime} min</span>
        </p>

        <p className="mt-4 text-lg text-gray-200">{movie.overview}</p>
        <p className="mt-4 text-sm text-gray-400">Genres: {genres}</p>
        <p className="mt-1 text-sm text-gray-400">Starring: {cast}</p>

        {trailer ? (
          <a
            href={`https://www.youtube.com/watch?v=${trailer.key}`}
            target="_blank"
            className="mt-6 inline-block rounded bg-brand px-6 py-2 font-bold hover:bg-red-700"
          >
            Play Trailer
          </a>
        ) : (
          <span className="mt-6 inline-block rounded bg-brand/40 px-6 py-2 font-bold text-white/60">
            No Trailer Yet
          </span>
        )}
      </div>
    </main>
  );
}
