"use client";

// components/MyList.js
//
// The visitor's watchlist as a showcase shelf on the home page. While the list
// is empty it shows a short prompt instead, so the feature is discoverable.
import { useMemo } from "react";
import MovieRow from "./MovieRow";
import { PlusIcon } from "./icons";
import useLibrary from "./useLibrary";
import { itemFromRef } from "@/lib/library";

function EmptyMyList() {
  return (
    <section className="mb-10 px-6 md:px-12">
      <h2 className="mb-3 text-xl font-bold">My List</h2>
      <div className="flex items-center gap-4 rounded-2xl bg-white/5 px-5 py-5 ring-1 ring-white/10">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10">
          <PlusIcon />
        </span>
        <p className="text-sm text-gray-300">
          Press <span className="font-semibold text-white">+</span> on any title to save it here. Your list stays on this device.
        </p>
      </div>
    </section>
  );
}

export default function MyList() {
  const { library } = useLibrary();
  const movies = useMemo(
    () => library.watchlist.filter((entry) => entry.backdropPath).map(itemFromRef),
    [library.watchlist]
  );

  if (library.watchlist.length === 0) return <EmptyMyList />;
  return <MovieRow title="My List" href="/watchlist" movies={movies} variant="feature" />;
}
