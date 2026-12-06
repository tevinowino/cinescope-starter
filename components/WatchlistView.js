"use client";

// components/WatchlistView.js
//
// The "My List" page body: everything the visitor saved, newest first, with
// the same hover actions as elsewhere (the check mark removes a title).
import Link from "next/link";
import MovieGrid from "./MovieGrid";
import useLibrary from "./useLibrary";
import { itemFromRef } from "@/lib/library";

export default function WatchlistView() {
  const { library } = useLibrary();

  if (library.watchlist.length === 0) {
    return (
      <p className="max-w-md text-gray-400">
        Nothing saved yet. Press the + on any movie or show to keep it here, and we&apos;ll use it to suggest what to watch next.{" "}
        <Link href="/browse" className="text-brand underline-offset-4 hover:underline">
          Find something to save
        </Link>
        .
      </p>
    );
  }

  return <MovieGrid movies={library.watchlist.map(itemFromRef)} />;
}
