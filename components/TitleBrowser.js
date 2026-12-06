// components/TitleBrowser.js
//
// Filterable, paged results for a section page (Browse, a movie category, TV
// Shows). Filters live in the URL; results come from TMDB's discover endpoint
// so every page of results is complete and properly sorted.
//
//   type:      fixed media type for the page; omit to let the visitor choose
//              Movies or TV (Browse).
//   preset:    what the page means with no filters ({ sort, soon, recentDays }),
//              e.g. Top Rated = highest-rated first.
//   children:  optional default view (e.g. TV's shelves) shown while no filter
//              or page is chosen; the first filter swaps it for the results.
import Link from "next/link";
import FilterBar from "./FilterBar";
import MovieGrid from "./MovieGrid";
import { filtersToQuery, parseFilters, SORT_OPTIONS } from "@/lib/filters";
import { discoverTitles, getGenreOptions } from "@/lib/tmdb";

const SORTS = SORT_OPTIONS.filter((option) => option.value !== "relevance");

function PageLink({ basePath, filters, page, children }) {
  const query = filtersToQuery(filters, { page: page > 1 ? String(page) : "" });
  return (
    <Link
      href={query ? `${basePath}?${query}` : basePath}
      className="rounded-full bg-white/10 px-5 py-2 text-sm font-semibold transition hover:bg-white/20"
    >
      {children}
    </Link>
  );
}

export default async function TitleBrowser({ basePath, type, preset = {}, searchParamsPromise, children }) {
  const query = await searchParamsPromise;
  const parsed = parseFilters(query);
  const mediaType = type ?? (parsed.type || "movie");
  const requestedPage = Number(Array.isArray(query.page) ? query.page[0] : query.page) || 1;
  const hasChoice =
    Boolean(parsed.genre || parsed.year || parsed.rating || parsed.soon || parsed.type) ||
    parsed.sort !== "relevance" ||
    requestedPage > 1;

  // What the controls show: the visitor's pick, else the page's own default.
  const filters = { ...parsed, type: mediaType, sort: parsed.sort === "relevance" ? (preset.sort ?? "popular") : parsed.sort };
  const genres = await getGenreOptions(mediaType);
  const bar = (
    <FilterBar genres={genres} filters={filters} showType={!type} showTypeAll={false} showSoon={!preset.soon} sortOptions={SORTS} />
  );

  if (children && !hasChoice) {
    return (
      <>
        <div className="px-6 md:px-12">{bar}</div>
        {children}
      </>
    );
  }

  const { results, page, totalPages } = await discoverTitles({
    ...preset,
    ...filters,
    soon: preset.soon || filters.soon,
    page: requestedPage,
  });

  return (
    <div className={children ? "px-6 md:px-12" : undefined}>
      {bar}

      {results.length === 0 ? (
        <p className="text-gray-400">Nothing matches these filters. Try removing one.</p>
      ) : (
        <MovieGrid movies={results} />
      )}

      {totalPages > 1 && (
        <nav aria-label="Pages" className="mt-10 flex items-center justify-center gap-4">
          {page > 1 && (
            <PageLink basePath={basePath} filters={filters} page={page - 1}>
              Previous
            </PageLink>
          )}
          <span className="text-sm tabular-nums text-gray-400">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <PageLink basePath={basePath} filters={filters} page={page + 1}>
              Next
            </PageLink>
          )}
        </nav>
      )}
    </div>
  );
}
