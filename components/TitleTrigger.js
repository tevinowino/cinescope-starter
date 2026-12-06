"use client";

// components/TitleTrigger.js
//
// A link to a movie or series page that, on a plain click, opens the title
// pop-up instead. Middle-click, Ctrl/Cmd-click and "open in new tab" still
// reach the real page, and so does everything when JavaScript is unavailable.
import Link from "next/link";
import { titleHref, titleName } from "@/lib/format";
import { useTitleModal } from "./TitleModalProvider";

function isPlainLeftClick(event) {
  return event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
}

export default function TitleTrigger({ item, watch = false, resume = null, className, children, "aria-label": ariaLabel }) {
  const modal = useTitleModal();

  function handleClick(event) {
    if (!modal || event.defaultPrevented || !isPlainLeftClick(event)) return;
    event.preventDefault();
    const box = event.currentTarget.getBoundingClientRect();
    modal.openTitle(item, { watch, resume, origin: { x: box.left + box.width / 2, y: box.top + box.height / 2 } });
  }

  return (
    <Link
      href={titleHref(item)}
      onClick={handleClick}
      className={className}
      aria-haspopup="dialog"
      aria-label={ariaLabel ?? titleName(item)}
    >
      {children}
    </Link>
  );
}
