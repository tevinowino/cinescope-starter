// components/MovieRow.js
//
// A titled shelf of movies. `href` (optional) makes the title a "See all" link,
// `subtitle` adds a short line above it. `cardProps(movie)` (client callers
// only) supplies extra MovieCard props per movie, e.g. resume progress.
//   variant "poster": horizontally scrolling posters, ~6 visible on desktop.
//   variant "ranked": the same, numbered 1..n (a Top 10 chart).
//   variant "feature": large 4:5 showcase cards, ~3 visible on desktop, with
//                      snap scrolling and arrows - for the page's hero shelves.
//                      Short shelves do not strand a lone card: one title
//                      becomes a full-width banner, two split the row in half.
import Link from "next/link";
import MovieCard from "./MovieCard";
import ShelfScroller from "./ShelfScroller";
import { ChevronRightIcon } from "./icons";

const ITEM_WIDTH = {
  poster: "w-[46%] sm:w-[32%] md:w-[26%] lg:w-[calc((100%-4*1rem)/5)]",
  feature: "w-[78%] sm:w-[46%] lg:w-[calc((100%-2*1rem)/3)]",
};

// How a feature shelf lays out `count` titles: card width on desktop and the
// card's shape (see MovieCard `shape`).
function featureLayout(count) {
  if (count === 1) return { itemWidth: "w-full", shape: "banner" };
  if (count === 2) return { itemWidth: "w-[78%] sm:w-[calc((100%-1rem)/2)]", shape: "half" };
  return { itemWidth: ITEM_WIDTH.feature, shape: "portrait" };
}

export default function MovieRow({ title, subtitle, movies, href, variant = "poster", cardProps }) {
  if (movies.length === 0) return null;
  const feature = variant === "feature" ? featureLayout(movies.length) : null;
  const itemWidth = feature?.itemWidth ?? ITEM_WIDTH[variant] ?? ITEM_WIDTH.poster;

  const heading = <h2 className="text-xl font-bold">{title}</h2>;

  // content-visibility: shelves below the fold are not laid out or painted
  // until scrolled near.
  return (
    <section className="mb-10 px-6 [contain-intrinsic-size:auto_28rem] [content-visibility:auto] md:px-12">
      <div className="mb-3">
        {href ? (
          <Link href={href} className="group inline-flex items-center gap-1 rounded hover:text-white/80">
            {heading}
            <ChevronRightIcon className="size-4 text-gray-400 transition group-hover:translate-x-0.5" />
          </Link>
        ) : (
          heading
        )}
        {subtitle && <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>}
      </div>
      <ShelfScroller>
        {movies.map((movie, index) => (
          <div key={movie.id} className={`shrink-0 snap-start ${itemWidth}`}>
            <MovieCard movie={movie} variant={variant} shape={feature?.shape} rank={index + 1} {...cardProps?.(movie)} />
          </div>
        ))}
      </ShelfScroller>
    </section>
  );
}
