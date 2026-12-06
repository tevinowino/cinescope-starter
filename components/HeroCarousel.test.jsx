// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HeroCarousel from "./HeroCarousel";
import TitleModalProvider from "./TitleModalProvider";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }) => <a href={href} {...props}>{children}</a> }));

const movies = [
  { id: 1, title: "First Film", backdrop_path: "/1.jpg", genre_names: [], trailers: [{ key: "trailer-one" }] },
  { id: 2, title: "Second Film", backdrop_path: "/2.jpg", genre_names: [], trailers: [{ key: "trailer-two" }] },
];

function endCurrentTrailer() {
  const iframe = document.querySelector("iframe");
  act(() => {
    window.dispatchEvent(
      new MessageEvent("message", { source: iframe.contentWindow, data: JSON.stringify({ event: "onStateChange", info: 0 }) })
    );
  });
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("HeroCarousel", () => {
  it("moves to the next movie's poster when a trailer ends, then plays its trailer after 4 seconds", () => {
    render(
      <TitleModalProvider>
        <HeroCarousel movies={movies} />
      </TitleModalProvider>
    );
    act(() => vi.advanceTimersByTime(4000));
    expect(document.querySelector("iframe").getAttribute("src")).toContain("trailer-one");

    endCurrentTrailer();

    expect(screen.getByRole("heading", { name: "Second Film" })).toBeTruthy();
    expect(document.querySelector("iframe")).toBeNull();
    act(() => vi.advanceTimersByTime(4000));
    expect(document.querySelector("iframe").getAttribute("src")).toContain("trailer-two");
  });

  it("wraps from the last movie back to the first", () => {
    render(
      <TitleModalProvider>
        <HeroCarousel movies={movies} />
      </TitleModalProvider>
    );
    act(() => vi.advanceTimersByTime(4000));
    endCurrentTrailer();
    act(() => vi.advanceTimersByTime(4000));

    endCurrentTrailer();

    expect(screen.getByRole("heading", { name: "First Film" })).toBeTruthy();
  });
});
