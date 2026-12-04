# CineScope starter

A movie app starter for students, built with **Next.js 16**, **JavaScript** and **Tailwind CSS**.

The design is finished. The app runs on **pretend (mock) movies** for now. Your job is to connect it to the real **TMDB API** so it shows real movies, posters and trailers.

## What's already built

| Page | Address | File |
| --- | --- | --- |
| Home (big banner + rows of posters) | `/` | `app/page.js` |
| Category (Popular, Top Rated, Upcoming, Now Playing) | `/category/popular` | `app/category/[slug]/page.js` |
| Movie details | `/movie/1` | `app/movie/[id]/page.js` |
| Search | `/search?q=night` | `app/search/page.js` |
| 404 page | any wrong address | `app/not-found.js` |
| Loading spinner | shown while a page loads | `app/loading.js` |

Reusable pieces live in `components/`: `Navbar.js`, `MovieCard.js` and `MovieRow.js`.

## Run it

You need Node.js 20.9 or newer.

```bash
git clone <this repo's URL>
cd cinescope
npm install
npm run dev
```

Open http://localhost:3000.

## Your task

All the movie data comes from one file: **`lib/tmdb.js`**. Right now it returns mock movies.

1. Get a TMDB API Read Access Token (guide, Step 1).
2. Copy `.env.example` to a new file called `.env.local` and paste your token after `TMDB_TOKEN=` (guide, Step 3). Restart `npm run dev`.
3. Replace the mock code in `lib/tmdb.js` with real `fetch` requests to TMDB (guide, Step 4). Keep the same function names: `getTrending`, `getMovies`, `searchMovies`, `getMovie` and `imageUrl`.
4. Refresh the browser. Every page should now show real movies, without changing any page files.

`next.config.mjs` already allows images from `image.tmdb.org`, so posters will appear as soon as your data has real `poster_path` values.

## Never share your token

`.env.local` is listed in `.gitignore`, so Git will not upload it. Before you push, run `git status` and make sure `.env.local` is not in the list.

## Credit

This product uses the TMDB API but is not endorsed or certified by TMDB.
