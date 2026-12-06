"use client";

// components/ShelfScroller.js
//
// A horizontally scrolling shelf with snap points and previous / next arrows
// that appear on hover (always reachable by keyboard) and disappear at either
// end. Children are the shelf items; each should be `shrink-0` with its own
// width. Arrows page by ~90% of the visible width.
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronRightIcon } from "./icons";

const PAGE_FRACTION = 0.9;
const EDGE_TOLERANCE_PX = 4;

function ArrowButton({ direction, onClick, visible }) {
  const isPrevious = direction === "previous";
  return (
    <button
      type="button"
      onClick={onClick}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      aria-label={isPrevious ? "Previous titles" : "Next titles"}
      className={`absolute top-1/2 z-30 hidden size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur-md transition hover:bg-black/80 focus-visible:opacity-100 active:scale-95 md:flex ${
        isPrevious ? "left-1" : "right-1"
      } ${visible ? "group-hover/shelf:opacity-100" : "pointer-events-none"}`}
    >
      <ChevronRightIcon className={`size-5 ${isPrevious ? "rotate-180" : ""}`} />
    </button>
  );
}

export default function ShelfScroller({ children }) {
  const scrollerRef = useRef(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setEdges({
      atStart: el.scrollLeft <= EDGE_TOLERANCE_PX,
      atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - EDGE_TOLERANCE_PX,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  function page(direction) {
    const el = scrollerRef.current;
    el?.scrollBy({ left: direction * el.clientWidth * PAGE_FRACTION, behavior: "smooth" });
  }

  return (
    <div className="group/shelf relative">
      <div
        ref={scrollerRef}
        onScroll={measure}
        className="no-scrollbar -mx-2 flex snap-x snap-mandatory scroll-px-2 gap-4 overflow-x-auto px-2 py-2"
      >
        {children}
      </div>
      <ArrowButton direction="previous" onClick={() => page(-1)} visible={!edges.atStart} />
      <ArrowButton direction="next" onClick={() => page(1)} visible={!edges.atEnd} />
    </div>
  );
}
