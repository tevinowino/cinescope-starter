// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TrailerBackdrop from "./TrailerBackdrop";

// next/image needs the Next.js runtime; a plain <img> is enough here.
vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("TrailerBackdrop", () => {
  it("shows only the backdrop image before 4 seconds have passed", () => {
    const { container } = render(
      <TrailerBackdrop backdropUrl="https://image.tmdb.org/t/p/original/b.jpg" alt="Skyline Riders" trailerKey="abc123" />
    );

    act(() => vi.advanceTimersByTime(3999));

    expect(container.querySelector("img")).not.toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("starts a muted, autoplaying trailer after 4 seconds", () => {
    const { container } = render(
      <TrailerBackdrop backdropUrl="https://image.tmdb.org/t/p/original/b.jpg" alt="Skyline Riders" trailerKey="abc123" />
    );

    act(() => vi.advanceTimersByTime(4000));

    const iframe = container.querySelector("iframe");
    expect(iframe.getAttribute("src")).toContain("/embed/abc123?");
    expect(iframe.getAttribute("src")).toContain("autoplay=1");
    expect(iframe.getAttribute("src")).toContain("mute=1");
  });

  it("never starts a trailer when the movie has none", () => {
    const { container } = render(
      <TrailerBackdrop backdropUrl="https://image.tmdb.org/t/p/original/b.jpg" alt="Skyline Riders" />
    );

    act(() => vi.advanceTimersByTime(60000));

    expect(container.querySelector("iframe")).toBeNull();
  });

  it("never uses the playlist parameter that makes YouTube show prev/next buttons", () => {
    const { container } = render(
      <TrailerBackdrop backdropUrl="https://image.tmdb.org/t/p/original/b.jpg" alt="Skyline Riders" trailerKey="abc123" />
    );

    act(() => vi.advanceTimersByTime(4000));

    const src = container.querySelector("iframe").getAttribute("src");
    expect(src).not.toContain("playlist");
    expect(src).toContain("controls=0");
  });

  it("goes back to the poster, without replaying, when YouTube reports the trailer ended", () => {
    const { container } = render(
      <TrailerBackdrop backdropUrl="https://image.tmdb.org/t/p/original/b.jpg" alt="Skyline Riders" trailerKey="abc123" />
    );
    act(() => vi.advanceTimersByTime(4000));
    const iframe = container.querySelector("iframe");

    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          source: iframe.contentWindow,
          data: JSON.stringify({ event: "onStateChange", info: 0 }),
        })
      );
    });

    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("img")).not.toBeNull();
    act(() => vi.advanceTimersByTime(10_000));
    expect(container.querySelector("iframe")).toBeNull();
  });

  it("calls onEnded when the trailer ends", () => {
    const onEnded = vi.fn();
    const { container } = render(
      <TrailerBackdrop
        backdropUrl="https://image.tmdb.org/t/p/original/b.jpg"
        alt="Skyline Riders"
        trailerKey="abc123"
        onEnded={onEnded}
      />
    );
    act(() => vi.advanceTimersByTime(4000));
    const iframe = container.querySelector("iframe");

    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          source: iframe.contentWindow,
          data: JSON.stringify({ event: "onStateChange", info: 0 }),
        })
      );
    });

    expect(onEnded).toHaveBeenCalledTimes(1);
  });
});
