// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ContinueWatching from "./ContinueWatching";
import TitleModalProvider from "./TitleModalProvider";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }) => <a href={href} {...props}>{children}</a> }));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("ContinueWatching", () => {
  it("shows an unfinished title with a bar at the point where the viewer stopped", () => {
    const record = {
      id: 7,
      mediaType: "movie",
      title: "Skyline Riders",
      backdropPath: "/b.jpg",
      posterPath: null,
      genreIds: [],
      genreNames: ["Drama"],
      castIds: [],
      season: null,
      episode: null,
      positionSeconds: 1500,
      durationSeconds: 6000,
      finished: false,
      updatedAt: 1,
    };
    localStorage.setItem("synox:library", JSON.stringify({ watchlist: [], progress: { "movie:7": record } }));

    render(
      <TitleModalProvider>
        <ContinueWatching />
      </TitleModalProvider>
    );

    expect(screen.getByRole("heading", { name: "Continue Watching" })).toBeTruthy();
    expect(screen.getByRole("progressbar", { name: "Watched" }).getAttribute("aria-valuenow")).toBe("25");
    expect(screen.getByText(/1h 15m left/)).toBeTruthy();
  });

  it("renders nothing when nothing has been started", () => {
    render(
      <TitleModalProvider>
        <ContinueWatching />
      </TitleModalProvider>
    );

    expect(screen.queryByRole("heading", { name: "Continue Watching" })).toBeNull();
  });

  it("removes a title from the shelf and from storage when its remove button is pressed", () => {
    const record = {
      id: 7,
      mediaType: "movie",
      title: "Skyline Riders",
      backdropPath: "/b.jpg",
      genreNames: [],
      positionSeconds: 1500,
      durationSeconds: 6000,
      finished: false,
      updatedAt: 1,
    };
    localStorage.setItem("synox:library", JSON.stringify({ watchlist: [], progress: { "movie:7": record } }));
    render(
      <TitleModalProvider>
        <ContinueWatching />
      </TitleModalProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Remove Skyline Riders from Continue Watching" }));

    expect(screen.queryByRole("heading", { name: "Continue Watching" })).toBeNull();
    expect(JSON.parse(localStorage.getItem("synox:library")).progress).toEqual({});
  });
});
