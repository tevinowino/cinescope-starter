"use client";

// components/CardHoverActions.js
//
// What a card shows on hover or keyboard focus: a smooth dark gradient over
// its lower half, a play icon and label on the left, and
// plain icon buttons on the right - add to My List (+) and details (...).
// No panel, no pills. Hidden on touch-only devices, where a tap opens the
// pop-up instead.
//
// Sits beside the card's link, never inside it: buttons cannot live in an <a>.
import TitleTrigger from "./TitleTrigger";
import WatchlistButton from "./WatchlistButton";
import { MoreIcon, PlayIcon } from "./icons";
import { titleName } from "@/lib/format";
import { toTitleRef } from "@/lib/library";

// The overlay itself never takes clicks, so pressing anywhere on the card
// opens the pop-up through the card's own link; only the controls are
// clickable (`pointer-events-auto` on them below).
//
// Same size, radius and hover scale as the card tile, so the overlay is the
// card's own surface rather than a box laid on top of it.
const OVERLAY =
  "pointer-events-none absolute inset-0 z-10 flex items-end justify-between gap-2 overflow-hidden rounded-xl px-3 pb-2.5 opacity-0 transition duration-300 group-hover:scale-[1.03] group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:hidden motion-reduce:transition-none";

// One smooth darkening from the card's lower half to its bottom edge - no
// blur, so no visible band.
const FADE =
  "pointer-events-none absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/40 via-45% to-transparent to-75%";

const ICON_BUTTON = "flex size-9 items-center justify-center rounded-full text-white/90 transition hover:bg-white/20 hover:text-white active:scale-95";

export default function CardHoverActions({ movie, resume = null }) {
  const title = titleName(movie);

  return (
    <div className={OVERLAY}>
      <span aria-hidden="true" className={FADE} />

      {movie.is_unreleased ? (
        <span className="pb-1.5 text-sm font-semibold text-gray-100">Coming soon</span>
      ) : (
        <TitleTrigger
          item={movie}
          watch
          resume={resume}
          aria-label={`${resume ? "Resume" : "Watch"} ${title}`}
          className="pointer-events-auto flex min-w-0 items-center gap-2 pb-1.5 text-sm font-semibold text-gray-100 transition hover:text-white"
        >
          <PlayIcon className="size-4 shrink-0" />
          <span className="truncate">{resume ? "Resume" : "Watch"}</span>
        </TitleTrigger>
      )}

      <div className="pointer-events-auto flex shrink-0 items-center">
        <WatchlistButton titleRef={toTitleRef(movie)} variant="bare" />
        <TitleTrigger item={movie} aria-label={`Details for ${title}`} className={ICON_BUTTON}>
          <MoreIcon />
        </TitleTrigger>
      </div>
    </div>
  );
}
