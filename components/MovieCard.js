// components/MovieCard.js
//
// One movie or series as a tile. It fills the width its parent gives it.
//   variant "poster" (default): 2:3 poster.
//   variant "ranked":           poster with a big chart position (`rank`) over it.
//   variant "feature":          large 4:5 backdrop card with the title and genres
//                               set big at the bottom. With `progress` it also shows
//                               a full-width bar (start to end) marking where the
//                               visitor stopped, and `caption` (e.g. "42m left").
//                               `shape` sets its proportions: "portrait" (4:5, the
//                               default), "half" (two share a row) or "banner"
//                               (one fills the row).
// Clicking opens the title pop-up. Hovering (or focusing) fades in a bottom
// gradient with Watch, My List (+) and details (...) actions (see
// CardHoverActions). `progress` (0-1) draws a
// resume bar, and `resume` ({ season, episode }) makes Watch say "Resume".
// `onRemove` (optional) adds a corner button that takes the card out of its
// shelf, e.g. Continue Watching.
import Image from "next/image";
import CardHoverActions from "./CardHoverActions";
import TitleTrigger from "./TitleTrigger";
import { CloseIcon, PlayIcon } from "./icons";
import { formatMetaLine, titleName } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { toLeanItem } from "@/lib/titleSummary";

const FEATURE_ASPECT = {
  portrait: "aspect-[4/5]",
  half: "aspect-[4/5] sm:aspect-[4/3]",
  banner: "aspect-[16/10] sm:aspect-[21/9]",
};

const TILE =
  "relative block overflow-hidden rounded-xl ring-1 ring-white/10 transition duration-300 group-hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-white active:scale-[0.98]";

function TitlePlaceholder({ title }) {
  return (
    <div className="flex h-full flex-col justify-end bg-linear-to-b from-neutral-700 via-neutral-900 to-black p-3">
      <span className="mb-2 h-1 w-8 bg-brand" />
      <span className="text-sm font-bold leading-tight">{title}</span>
    </div>
  );
}

function ComingSoonBadge({ side = "left" }) {
  return (
    <span
      className={`absolute top-2 z-10 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold backdrop-blur-md ${
        side === "left" ? "left-2" : "right-2"
      }`}
    >
      Coming Soon
    </span>
  );
}

function ProgressBar({ fraction }) {
  return (
    <span className="absolute inset-x-0 bottom-0 z-20 block h-1.5 bg-white/25" role="progressbar" aria-label="Watched" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.min(Math.max(fraction, 0), 1) * 100)}>
      <span className="block h-full bg-brand" style={{ width: `${Math.round(Math.min(Math.max(fraction, 0.03), 1) * 100)}%` }} />
    </span>
  );
}

export default function MovieCard({ movie, variant = "poster", rank, progress = null, caption = null, resume = null, shape = "portrait", onRemove = null }) {
  const title = titleName(movie);
  const leanItem = toLeanItem(movie);
  const isWide = variant === "feature";
  const artwork = isWide ? imageUrl(movie.backdrop_path, "w1280") : imageUrl(movie.poster_path, "w342");
  const isRanked = variant === "ranked" && rank;

  return (
    <div className="group relative">
      <TitleTrigger item={leanItem} resume={resume} watch={Boolean(resume)} className={`${TILE} ${isWide ? FEATURE_ASPECT[shape] : "aspect-[2/3]"}`}>
        {artwork ? (
          <Image
            src={artwork}
            alt={title}
            fill
            sizes={isWide ? shape === "portrait" ? "(min-width: 1024px) 33vw, 78vw" : "(min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 16vw, 44vw"}
            className="object-cover"
          />
        ) : (
          <TitlePlaceholder title={title} />
        )}

        {isWide && (
          <>
            <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/25 via-40% to-transparent to-65%" />
            <div className={`absolute inset-x-6 transition duration-200 group-hover:-translate-y-9 group-focus-within:-translate-y-9 motion-reduce:transition-none ${progress !== null ? "bottom-8" : "bottom-6"}`}>
              <p className={`font-display font-bold leading-[1.05] tracking-tight text-balance ${shape === "banner" ? "text-3xl sm:text-5xl" : "text-3xl"}`}>{title}</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-200">
                <PlayIcon className="size-3.5" />
                {caption ?? formatMetaLine(movie)}
              </p>
            </div>
          </>
        )}

        {isRanked && (
          <>
            <div className="absolute inset-0 bg-linear-to-b from-black/70 via-transparent to-transparent" />
            <span className="absolute left-3 top-1 text-5xl font-bold leading-none drop-shadow-lg">{rank}</span>
          </>
        )}

        {movie.is_unreleased && <ComingSoonBadge side={isRanked ? "right" : "left"} />}
        {progress !== null && <ProgressBar fraction={progress} />}
      </TitleTrigger>

      <CardHoverActions movie={leanItem} resume={resume} />

      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(movie)}
          aria-label={`Remove ${title} from Continue Watching`}
          className="absolute right-3 top-3 z-30 flex size-8 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-md transition hover:bg-black/80 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 active:scale-95 [@media(hover:none)]:opacity-100"
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </div>
  );
}
