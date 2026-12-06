// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EpisodeBrowser from "./EpisodeBrowser";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
});

const SEASONS = [
  { id: 1, season_number: 1, name: "Season 1" },
  { id: 2, season_number: 2, name: "Season 2" },
];

const SEASON_1_EPISODES = [
  { id: 101, episode_number: 1, season_number: 1, name: "Pilot", runtime: 58, still_path: null, overview: "" },
  { id: 102, episode_number: 2, season_number: 1, name: "Cat's in the Bag", runtime: 48, still_path: null, overview: "" },
];

describe("EpisodeBrowser", () => {
  it("waits for play, then plays the episode that is picked and keeps the chosen server", () => {
    const { container } = render(
      <EpisodeBrowser
        showId={1396}
        showTitle="Breaking Bad"
        seasons={SEASONS}
        initialSeasonNumber={1}
        initialEpisodes={SEASON_1_EPISODES}
      />
    );

    expect(container.querySelector("iframe")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Cat's in the Bag/i }));
    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://www.vidy.st/tv/1396/1/2?color=0ea5e9");

    fireEvent.click(screen.getByRole("radio", { name: /Server 3/ }));
    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://vidup.to/tv/1396/1/2?theme=0ea5e9");
  });

  it("marks the episode that is playing", () => {
    render(
      <EpisodeBrowser
        showId={1396}
        showTitle="Breaking Bad"
        seasons={SEASONS}
        initialSeasonNumber={1}
        initialEpisodes={SEASON_1_EPISODES}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Cat's in the Bag/i }));

    expect(screen.getByRole("button", { name: /Cat's in the Bag/i }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("button", { name: /Pilot/i }).getAttribute("aria-current")).toBeNull();
  });

  it("loads a newly selected season from the season API", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        season_number: 2,
        episodes: [
          { id: 201, episode_number: 1, season_number: 2, name: "Seven Thirty-Seven", runtime: 47, still_path: null, overview: "" },
        ],
      }),
    });

    render(
      <EpisodeBrowser
        showId={1396}
        showTitle="Breaking Bad"
        seasons={SEASONS}
        initialSeasonNumber={1}
        initialEpisodes={SEASON_1_EPISODES}
      />
    );

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2" } });

    await waitFor(() => {
      expect(screen.getByText("Seven Thirty-Seven")).toBeTruthy();
    });
    expect(globalThis.fetch).toHaveBeenCalledWith("/api/tv/1396/season/2");
  });

  it("offers a retry when a season fails to load", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false, json: async () => ({}) });

    render(
      <EpisodeBrowser
        showId={1396}
        showTitle="Breaking Bad"
        seasons={SEASONS}
        initialSeasonNumber={1}
        initialEpisodes={SEASON_1_EPISODES}
      />
    );

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2" } });

    expect(await screen.findByText("Could not load season 2.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
  });
});
