"use client";

// components/Navbar.js
//
// Site navigation. Logo on the left, the main destinations in a floating glass
// pill (the current one highlighted), and a search that opens from an icon.
// On narrow screens the pill drops to its own scrollable row under the logo.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import BrandLogo from "./BrandLogo";
import { InstallButton } from "./InstallApp";
import { BookmarkIcon, ClockIcon, CloseIcon, GridIcon, HomeIcon, MenuIcon, SearchIcon, TvIcon } from "./icons";

const DESTINATIONS = [
  { href: "/", label: "Home", Icon: HomeIcon, matches: (path) => path === "/" },
  { href: "/browse", label: "Browse", Icon: GridIcon, matches: (path) => path.startsWith("/browse") || path.startsWith("/movie") },
  { href: "/tv", label: "TV Shows", Icon: TvIcon, matches: (path) => path.startsWith("/tv") },
  { href: "/category/upcoming", label: "Coming Soon", Icon: ClockIcon, matches: (path) => path === "/category/upcoming" },
  { href: "/watchlist", label: "My List", Icon: BookmarkIcon, matches: (path) => path.startsWith("/watchlist") },
];

const MORE_LINKS = [
  { href: "/category/popular", label: "Popular movies" },
  { href: "/category/top_rated", label: "Top rated movies" },
  { href: "/category/now_playing", label: "Now playing" },
];
const MENU_ID = "site-menu";

// Phone menu: a popover (light-dismiss, Escape and focus handled by the
// browser) holding the sections the tab bar has no room for, and Install App.
function MobileMenu() {
  const menuRef = useRef(null);
  const close = () => menuRef.current?.hidePopover();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-label="Menu"
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-gray-200 ring-1 ring-white/10 backdrop-blur-xl active:scale-95"
      >
        <MenuIcon />
      </button>
      <div
        ref={menuRef}
        id={MENU_ID}
        popover="auto"
        className="fixed inset-auto right-4 top-[calc(4rem+env(safe-area-inset-top))] m-0 w-64 rounded-2xl bg-[#252528]/95 p-2 text-white shadow-2xl ring-1 ring-white/10 backdrop-blur-xl"
      >
        <InstallButton className="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-black active:scale-[0.98]" />
        <ul>
          {MORE_LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} onClick={close} className="block rounded-xl px-4 py-3 text-sm text-gray-200 active:bg-white/10">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SearchBox() {
  const router = useRouter();
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);

  function openSearch() {
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function submit(event) {
    event.preventDefault();
    const query = inputRef.current.value.trim();
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className={`flex h-10 items-center overflow-hidden rounded-full bg-white/10 backdrop-blur-xl ring-1 ring-white/10 transition-[width,background-color] duration-300 ease-out focus-within:bg-white/15 motion-reduce:transition-none ${
        open ? "w-44 sm:w-64" : "w-10"
      }`}
    >
      <button
        type={open ? "submit" : "button"}
        onClick={open ? undefined : openSearch}
        aria-label={open ? "Search" : "Open search"}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center text-gray-200 hover:text-white"
      >
        <SearchIcon className="size-4" />
      </button>
      <input
        ref={inputRef}
        name="q"
        type="search"
        aria-label="Search movies and shows"
        placeholder="Search"
        tabIndex={open ? 0 : -1}
        onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
        onBlur={(event) => !event.target.value && setOpen(false)}
        className="min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none placeholder:text-gray-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {open && (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            inputRef.current.value = "";
            setOpen(false);
          }}
          aria-label="Close search"
          className="mr-1 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-300 hover:text-white"
        >
          <CloseIcon className="size-3.5" />
        </button>
      )}
    </form>
  );
}

// Phone navigation: a tab bar pinned to the bottom edge, where the thumb is.
function TabBar({ pathname }) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-black/70 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {DESTINATIONS.map(({ href, label, Icon, matches }) => {
          const current = matches(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors active:scale-95 ${
                  current ? "text-white" : "text-gray-400"
                }`}
              >
                <Icon className={`size-6 ${current ? "text-brand" : ""}`} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function Navbar() {
  const pathname = usePathname();

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed top-0 z-50 flex w-full items-center justify-between gap-x-4 px-6 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-12 lg:grid lg:grid-cols-[1fr_auto_1fr]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-black/80 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        />

        <Link href="/" aria-label="synox home" className="lg:justify-self-start">
          <BrandLogo />
        </Link>

        <ul className="no-scrollbar hidden gap-1 rounded-full bg-black/35 p-1 ring-1 ring-white/10 backdrop-blur-xl lg:flex lg:w-fit lg:justify-self-center">
          {DESTINATIONS.map(({ href, label, matches }) => {
            const current = matches(pathname);
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={`block rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    current ? "bg-white/20 text-white" : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 lg:justify-self-end">
          <InstallButton className="hidden cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition hover:bg-white/85 active:scale-95 lg:inline-flex" />
          <SearchBox />
          <MobileMenu />
        </div>
      </nav>
      <TabBar pathname={pathname} />
    </>
  );
}
