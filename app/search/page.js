// app/search/page.js
import Link from "next/link";
import { Suspense } from "react";
import FilterBar from "@/components/FilterBar";
import MovieGrid from "@/components/MovieGrid";
import { filterAndSortTitles, genreOptionsFrom, parseFilters } from "@/lib/filters";
import { searchTitles } from "@/lib/tmdb";

async function SearchResults({ searchParamsPromise }) {
  const query = await searchParamsPromise;
  const text = String(Array.isArray(query.q) ? query.q[0] : (query.q ?? "")).trim();
  const filters = parseFilters(query);

  if (!text) {
    return (
      <>
        <h1 className="mb-3 text-2xl font-bold">Search</h1>
        <p className="text-gray-400">
          Type a movie or TV show name in the search box, or{" "}
          <Link href="/browse" className="text-brand underline-offset-4 hover:underline">
            browse by genre, year and rating
          </Link>
          .
        </p>
      </>
    );
  }

  const found = await searchTitles(text);
  const results = filterAndSortTitles(found, filters);
  const isFiltered = results.length !== found.length;

  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Results for &ldquo;{text}&rdquo;</h1>
      <p className="mb-6 text-sm text-gray-400" aria-live="polite">
        {found.length === 0
          ? "No movies or TV shows found."
          : `${results.length} ${results.length === 1 ? "title" : "titles"}${isFiltered ? ` of ${found.length}` : ""}`}
      </p>

      {found.length > 0 && <FilterBar genres={genreOptionsFrom(found)} filters={filters} />}

      {found.length > 0 && results.length === 0 && (
        <p className="text-gray-400">Nothing matches these filters. Try removing one.</p>
      )}
      <MovieGrid movies={results} />
    </>
  );
}

export default function SearchPage({ searchParams }) {
  return (
    <main className="px-6 pb-16 pt-28 md:px-12">
      <Suspense fallback={<p className="text-sm text-gray-400">Searching...</p>}>
        <SearchResults searchParamsPromise={searchParams} />
      </Suspense>
    </main>
  );
}
