"use client";

// components/WatchlistButton.js
//
// Adds a title to (or removes it from) "My List". `titleRef` is the title ref
// from lib/library.js (toTitleRef). Variants: "pill" - labelled, for action
// rows; "icon" - round, tinted; "bare" - just the glyph, for card footers.
import { CheckIcon, PlusIcon } from "./icons";
import useLibrary from "./useLibrary";

export default function WatchlistButton({ titleRef, variant = "pill" }) {
  const { isInWatchlist, toggleWatchlist } = useLibrary();
  const saved = isInWatchlist(titleRef);
  const Icon = saved ? CheckIcon : PlusIcon;
  const label = saved ? "In My List" : "My List";

  if (variant === "bare") {
    return (
      <button
        type="button"
        onClick={() => toggleWatchlist(titleRef)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${titleRef.title} from My List` : `Add ${titleRef.title} to My List`}
        className="flex size-9 cursor-pointer items-center justify-center rounded-full text-white/90 transition hover:bg-white/20 hover:text-white active:scale-95"
      >
        <Icon />
      </button>
    );
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={() => toggleWatchlist(titleRef)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${titleRef.title} from My List` : `Add ${titleRef.title} to My List`}
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/20 backdrop-blur transition hover:bg-white/35 active:scale-[0.95]"
      >
        <Icon />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleWatchlist(titleRef)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${titleRef.title} from My List` : `Add ${titleRef.title} to My List`}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition active:scale-[0.97] ${
        saved ? "bg-white/25 hover:bg-white/30" : "bg-white/15 hover:bg-white/25"
      }`}
    >
      <Icon className="size-4" /> {label}
    </button>
  );
}
