// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MovieCard from "./MovieCard";
import TitleModalProvider from "./TitleModalProvider";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ src, alt }) => <img src={src} alt={alt} />,
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }) => <a href={href} {...props}>{children}</a> }));

const SUMMARY = {
  id: 550,
  mediaType: "movie",
  title: "Fight Club",
  overview: "",
  year: "1999",
  genres: [],
  cast: [],
  seasons: [],
  href: "/movie/550",
};

beforeEach(() => {
  localStorage.clear();
  HTMLElement.prototype.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true, json: async () => SUMMARY });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderCard() {
  render(
    <TitleModalProvider>
      <MovieCard movie={{ id: 550, title: "Fight Club", poster_path: "/p.jpg", release_date: "1999-10-15" }} />
    </TitleModalProvider>
  );
}

describe("MovieCard", () => {
  it("opens the pop-up with the trailer view when the card itself is clicked", async () => {
    renderCard();

    fireEvent.click(screen.getByRole("link", { name: "Fight Club" }));

    expect(await screen.findByRole("dialog", { hidden: true })).toBeTruthy();
    await waitFor(() => expect(screen.getByRole("button", { name: /^Watch$/ })).toBeTruthy());
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("opens the pop-up already playing when the card's Watch control is clicked", async () => {
    renderCard();

    fireEvent.click(screen.getByRole("link", { name: "Watch Fight Club" }));

    await waitFor(() => expect(document.querySelector("iframe")).toBeTruthy());
  });
});
