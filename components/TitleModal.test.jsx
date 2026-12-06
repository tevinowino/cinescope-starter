// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TitleModalProvider from "./TitleModalProvider";
import TitleTrigger from "./TitleTrigger";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const FIGHT_CLUB_SUMMARY = {
  id: 550,
  mediaType: "movie",
  title: "Fight Club",
  overview: "An insomniac office worker forms an underground fight club.",
  backdropPath: "/b.jpg",
  posterPath: "/p.jpg",
  year: "1999",
  runtimeLabel: "2h 19m",
  certification: "R",
  rating: "8.4",
  genres: ["Drama"],
  trailerKey: null,
  credit: { label: "Director", name: "David Fincher" },
  cast: [{ id: 1, name: "Brad Pitt", character: "Tyler Durden", photoUrl: null }],
  seasons: [],
  href: "/movie/550",
};

function openFightClub() {
  render(
    <TitleModalProvider>
      <TitleTrigger item={{ id: 550, title: "Fight Club", genre_names: ["Drama"] }}>Fight Club card</TitleTrigger>
    </TitleModalProvider>
  );
  fireEvent.click(screen.getByRole("link", { name: "Fight Club" }));
}

beforeEach(() => {
  localStorage.clear();
  // jsdom does not implement the modal <dialog> API.
  // jsdom has no element scrolling.
  HTMLElement.prototype.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => FIGHT_CLUB_SUMMARY });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("title pop-up", () => {
  it("opens instead of navigating and shows the details once loaded", async () => {
    openFightClub();

    // The pop-up is a separately loaded chunk, so it appears a moment after the click.
    expect(await screen.findByRole("heading", { name: "Fight Club" })).toBeTruthy();
    await waitFor(() => expect(screen.getByText("Brad Pitt")).toBeTruthy());
    expect(globalThis.fetch).toHaveBeenCalledWith("/api/title/movie/550", expect.anything());
    expect(screen.getByText(/David Fincher/)).toBeTruthy();
  });

  it("links More Info to the title's own page", async () => {
    openFightClub();
    await waitFor(() => expect(screen.getByText("Brad Pitt")).toBeTruthy());

    expect(screen.getByRole("link", { name: /More Info/ }).getAttribute("href")).toBe("/movie/550");
  });

  it("starts the player with the server switch when Watch is pressed", async () => {
    openFightClub();
    await waitFor(() => expect(screen.getByText("Brad Pitt")).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: /Watch/ }));

    expect(document.querySelector("iframe").getAttribute("src")).toBe("https://www.vidy.st/movie/550?color=0ea5e9");
    fireEvent.click(screen.getByRole("radio", { name: /Server 2/ }));
    expect(document.querySelector("iframe").getAttribute("src")).toBe("https://vidfast.vc/movie/550?theme=0ea5e9");
  });

  it("goes back to the trailer from the player", async () => {
    openFightClub();
    await waitFor(() => expect(screen.getByText("Brad Pitt")).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: /Watch/ }));

    fireEvent.click(screen.getByRole("button", { name: "Back to trailer" }));

    expect(document.querySelector("iframe")).toBeNull();
    expect(screen.getByRole("button", { name: /Watch/ })).toBeTruthy();
  });

  it("closes with the close button after the close animation", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    openFightClub();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(screen.queryByRole("heading", { name: "Fight Club" })).toBeNull();
  });

  it("shows a release date instead of Watch or servers for an unreleased title", async () => {
    globalThis.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ ...FIGHT_CLUB_SUMMARY, isUnreleased: true, releaseLabel: "Coming December 25, 2999" }),
    });
    openFightClub();
    await waitFor(() => expect(screen.getByText("Brad Pitt")).toBeTruthy());

    expect(screen.getByText("Coming December 25, 2999")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Watch/ })).toBeNull();
    expect(screen.queryByRole("radio", { name: /Server/ })).toBeNull();
  });

  it("adds the title to My List and persists it in localStorage", async () => {
    openFightClub();
    await waitFor(() => expect(screen.getByText("Brad Pitt")).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "Add Fight Club to My List" }));

    expect(screen.getByRole("button", { name: "Remove Fight Club from My List" })).toBeTruthy();
    expect(JSON.parse(localStorage.getItem("synox:library")).watchlist[0].id).toBe(550);
  });

  it("puts the episodes beside the player when a series is playing and switches episode from there", async () => {
    const nightShiftSummary = {
      ...FIGHT_CLUB_SUMMARY,
      id: 9,
      mediaType: "tv",
      title: "Night Shift",
      href: "/tv/9",
      seasons: [{ season_number: 1, name: "Season 1" }],
    };
    globalThis.fetch.mockImplementation(async (url) => ({
      ok: true,
      json: async () =>
        String(url).includes("/season/")
          ? {
              episodes: [
                { id: 1, episode_number: 1, name: "Pilot" },
                { id: 2, episode_number: 2, name: "Second Shift" },
              ],
            }
          : nightShiftSummary,
    }));
    render(
      <TitleModalProvider>
        <TitleTrigger item={{ id: 9, name: "Night Shift", media_type: "tv" }}>Night Shift card</TitleTrigger>
      </TitleModalProvider>
    );
    fireEvent.click(screen.getByRole("link", { name: "Night Shift" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Watch/ })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: /Watch/ }));

    expect(document.querySelector("iframe").getAttribute("src")).toContain("/tv/9/1/1");
    expect(document.querySelector("dialog").getAttribute("data-layout")).toBe("theatre");
    fireEvent.click(await screen.findByRole("button", { name: /Second Shift/ }));

    expect(document.querySelector("iframe").getAttribute("src")).toContain("/tv/9/1/2");
  });

  it("lets Ctrl-click open the real page instead", () => {
    render(
      <TitleModalProvider>
        <TitleTrigger item={{ id: 550, title: "Fight Club" }}>Fight Club card</TitleTrigger>
      </TitleModalProvider>
    );

    fireEvent.click(screen.getByRole("link", { name: "Fight Club" }), { ctrlKey: true });

    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
