// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import EmbedPlayer from "./EmbedPlayer";
import { EMBED_PROVIDER_STORAGE_KEY } from "@/lib/embeds";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});

describe("EmbedPlayer", () => {
  it("does not contact any stream provider until the visitor presses play", () => {
    const { container } = render(<EmbedPlayer mediaType="movie" tmdbId={550} title="Fight Club" />);

    expect(container.querySelector("iframe")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Play Fight Club" }));

    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://www.vidy.st/movie/550?color=0ea5e9");
  });

  it("starts straight away with autoStart and switches between all servers", () => {
    const { container } = render(<EmbedPlayer mediaType="movie" tmdbId={550} title="Fight Club" autoStart />);

    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://www.vidy.st/movie/550?color=0ea5e9");
    expect(screen.getByRole("radio", { name: /Server 1/ }).getAttribute("aria-checked")).toBe("true");

    fireEvent.click(screen.getByRole("radio", { name: /Server 2/ }));
    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://vidfast.vc/movie/550?theme=0ea5e9");
    expect(localStorage.getItem(EMBED_PROVIDER_STORAGE_KEY)).toBe("vidfast");

    fireEvent.click(screen.getByRole("radio", { name: /Server 3/ }));
    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://vidup.to/movie/550?theme=0ea5e9");
    expect(localStorage.getItem(EMBED_PROVIDER_STORAGE_KEY)).toBe("vidup");
  });

  it("moves to the next server with the arrow keys", () => {
    render(<EmbedPlayer mediaType="movie" tmdbId={550} title="Fight Club" autoStart />);

    fireEvent.keyDown(screen.getByRole("radiogroup", { name: "Server" }), { key: "ArrowRight" });

    expect(screen.getByRole("radio", { name: /Server 2/ }).getAttribute("aria-checked")).toBe("true");
  });

  it("remembers the chosen server for the next player", () => {
    localStorage.setItem(EMBED_PROVIDER_STORAGE_KEY, "vidup");

    const { container } = render(<EmbedPlayer mediaType="movie" tmdbId={603} title="The Matrix" autoStart />);

    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://vidup.to/movie/603?theme=0ea5e9");
  });

  it("labels the episode and builds the episode URL for a series", () => {
    const { container } = render(
      <EmbedPlayer
        mediaType="tv"
        tmdbId={1396}
        title="Breaking Bad"
        season={2}
        episode={5}
        episodeTitle="Breakage"
        autoStart
      />
    );

    expect(screen.getByText("S2 E5 · Breakage")).toBeTruthy();
    expect(container.querySelector("iframe").getAttribute("src")).toBe("https://www.vidy.st/tv/1396/2/5?color=0ea5e9");
  });

  it("shows a fallback message when the season or episode number is invalid", () => {
    const { container } = render(
      <EmbedPlayer mediaType="tv" tmdbId={1396} title="Show" season={0} episode={1} />
    );

    expect(container.querySelector("iframe")).toBeNull();
    expect(screen.getByText(/Select a valid title or episode/i)).toBeTruthy();
  });
});
