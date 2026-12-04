// components/MovieCard.js
import Image from "next/image";
import Link from "next/link";
import { imageUrl } from "@/lib/tmdb";

export default function MovieCard({ movie }) {
  const poster = imageUrl(movie.poster_path, "w342");

  return (
    <Link
      href={`/movie/${movie.id}`}
      className="block w-36 shrink-0 transition duration-300 hover:scale-105 md:w-44"
    >
      {poster ? (
        <Image src={poster} alt={movie.title} width={342} height={513} className="rounded-md" />
      ) : (
        <div className="flex aspect-[2/3] flex-col justify-end rounded-md bg-linear-to-b from-neutral-700 via-neutral-900 to-black p-3 ring-1 ring-white/10">
          <span className="mb-2 h-1 w-8 bg-brand" />
          <span className="text-sm font-bold leading-tight">{movie.title}</span>
        </div>
      )}
    </Link>
  );
}
