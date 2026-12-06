# synox

A movie and TV app built with **Next.js 16** (App Router, Cache Components), **React 19**, **Tailwind CSS 4** and plain **JavaScript**. Data comes from the [TMDB API](https://www.themoviedb.org/). It is installable as a PWA.

## Features

- **Home** with a hero that turns into a muted trailer after 4 seconds, Continue Watching, My List, Picked for You, and showcase carousels.
- **Title pop-up**: clicking any card opens a pop-up with the trailer, essential info, cast, a Watch button and a "More Info" link to the full page. Series get a theatre layout: player on the left (two thirds), seasons and episodes on the right.
- **Playback** through embed providers (Vidy, VidFast, VidUp) with a server switcher. Unreleased titles show "Coming Soon" instead of a player.
- **My List** and **Continue Watching**, stored in this browser's `localStorage` (no account). Progress is tracked from the player's `postMessage` events when the provider sends them, otherwise estimated; resume uses each provider's documented start-time parameter.
- **Recommendations** from your watchlist, finished and started titles, favourite genres and actors. Only genre names and actor ids leave the browser.
- **Browse, Search and filters** (type, genre, year, rating, sort, coming soon) on Browse, TV Shows, every movie category and Search. Filters live in the URL.
- **PWA**: web app manifest, icons, a service worker (static assets and artwork cached, offline page), and an **Install App** button in the top bar (and in the phone menu) with an install pop-up. Browsers that cannot prompt (Safari, Firefox) get step-by-step instructions.
- **Mobile-native feel**: bottom tab bar on phones, safe-area insets, no tap flash, 16px inputs, bottom-sheet pop-up.

## Run it

You need Node.js 20.9 or newer and a free TMDB API Read Access Token.

```bash
npm install
cp .env.example .env.local   # then paste your token after TMDB_TOKEN=
npm run dev
```

Open http://localhost:3000.

`.env.local` is git-ignored. **Never put your token in `.env.example`**, which is tracked: that file is the template and must stay empty.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server (the service worker only runs here) |
| `npm run lint` | ESLint |
| `npm test` | Vitest (unit and component tests) |

If Vitest fails to start its workers on a slow machine, run it single-threaded: `npx vitest run --no-file-parallelism --maxWorkers=1 --pool=forks`.

## Project layout

| Path | Purpose |
| --- | --- |
| `app/` | Routes: home, `/browse`, `/category/[slug]`, `/movie/[id]`, `/tv`, `/tv/[id]`, `/search`, `/watchlist`, `/offline`, plus `manifest.js` and the `api/` routes the pop-up and recommendations call |
| `components/` | UI. `TitleModal*`, `EmbedPlayer`, `EpisodePanel`/`TheatreLayout`, `MovieCard`/`MovieRow`/`ShelfScroller`, `Navbar`, `InstallApp`, `FilterBar`/`TitleBrowser` |
| `lib/tmdb.js` | The only place that talks to TMDB (server-side, cached with `"use cache"`). Client code must not import it; use `lib/images.js` and `lib/format.js` |
| `lib/embeds.js` | Embed provider registry. Add a provider by appending one entry |
| `lib/library.js`, `lib/taste.js` | Watchlist, progress and the taste profile (pure functions plus the `localStorage` binding) |
| `lib/filters.js`, `lib/installPlatform.js`, `lib/playbackEvents.js` | Filter parsing, install-platform detection, player message parsing |
| `public/sw.js`, `public/icons/` | Service worker and app icons |
| `klaxon/` | Klaxon font files used for the wordmark |

## Notes

- **Performance**: pages send cards a slim copy of each title (`toLeanItem`) rather than the full TMDB record; the pop-up code loads separately; hero art uses the 1280px image.
- **Providers**: Vidy documents `progress` for start time; VidFast and VidUp document `startAt`. If a provider changes its parameters, edit its entry in `lib/embeds.js`.
- Browsers only offer installation on HTTPS or `localhost`.

## Credit

This product uses the TMDB API but is not endorsed or certified by TMDB.
