// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Navbar from "./Navbar";

const router = { push: vi.fn() };
let currentPath = "/";
vi.mock("next/navigation", () => ({ usePathname: () => currentPath, useRouter: () => router }));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }) => <a href={href} {...props}>{children}</a> }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Navbar", () => {
  it("marks the destination for the current page", () => {
    currentPath = "/tv/1396";

    render(<Navbar />);

    const desktopNav = within(screen.getByRole("navigation", { name: "Main" }));
    expect(desktopNav.getByRole("link", { name: "TV Shows" }).getAttribute("aria-current")).toBe("page");
    expect(desktopNav.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
  });

  it("offers the same destinations in the phone tab bar, with the current one marked", () => {
    currentPath = "/watchlist";

    render(<Navbar />);

    const tabBar = within(screen.getByRole("navigation", { name: "Primary" }));
    expect(tabBar.getAllByRole("link").map((link) => link.textContent)).toEqual(["Home", "Browse", "TV Shows", "Coming Soon", "My List"]);
    expect(tabBar.getByRole("link", { name: "My List" }).getAttribute("aria-current")).toBe("page");
  });

  it("opens the search from its icon and goes to the results page on submit", () => {
    currentPath = "/";
    render(<Navbar />);

    fireEvent.click(screen.getByRole("button", { name: "Open search" }));
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "dune part" } });
    fireEvent.submit(screen.getByRole("search"));

    expect(router.push).toHaveBeenCalledWith("/search?q=dune%20part");
  });
});
