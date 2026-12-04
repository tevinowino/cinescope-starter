// lib/tmdb.js
//
// STARTER VERSION: this file returns MOCK (pretend) movies so you can see the
// design before connecting to TMDB.
//
// Your job: follow Step 3 and Step 4 of the guide and replace the functions
// below with real requests to the TMDB API. Keep the SAME function names, and
// every page in the app will start showing real movies with no other changes.

// The movie lists we show in the navbar
export const categories = {
  popular: "Popular",
  top_rated: "Top Rated",
  upcoming: "Upcoming",
  now_playing: "Now Playing",
};

// ---------------------------------------------------------------------------
// Mock data. These are made-up movies shaped exactly like TMDB's data.
// Delete all of this once your real API code works.
// ---------------------------------------------------------------------------
const mockMovies = [
  { id: 1, title: "The Last Signal", overview: "When a deep-space station picks up a message from Earth's future, a lone engineer has 48 hours to decide whether to answer it.", release_date: "2026-03-14", vote_average: 8.1, runtime: 128, genres: ["Science Fiction", "Thriller"] },
  { id: 2, title: "Nairobi Nights", overview: "A taxi driver and a street artist cross paths over one long night in the city and uncover a secret that could change both their lives.", release_date: "2025-11-02", vote_average: 7.6, runtime: 112, genres: ["Drama", "Crime"] },
  { id: 3, title: "Paper Kingdoms", overview: "Two rival origami artists are forced to team up for the world championship in Kyoto.", release_date: "2026-01-20", vote_average: 7.2, runtime: 101, genres: ["Comedy", "Drama"] },
  { id: 4, title: "Below the Ice", overview: "A research team drilling in Antarctica discovers that something beneath the ice has been waiting for them.", release_date: "2025-09-09", vote_average: 6.9, runtime: 118, genres: ["Horror", "Mystery"] },
  { id: 5, title: "Run the Savannah", overview: "A young runner from a small village trains in secret to qualify for the marathon her father never got to finish.", release_date: "2026-05-30", vote_average: 8.4, runtime: 124, genres: ["Drama", "Family"] },
  { id: 6, title: "Glass Harbour", overview: "A detective returns to her coastal hometown to solve a case everyone else wants forgotten.", release_date: "2025-12-12", vote_average: 7.4, runtime: 133, genres: ["Crime", "Mystery"] },
  { id: 7, title: "Skyline Riders", overview: "A crew of drone racers takes on a corporation that wants to own the sky.", release_date: "2026-07-04", vote_average: 6.8, runtime: 109, genres: ["Action", "Adventure"] },
  { id: 8, title: "The Quiet Orchard", overview: "Three siblings reunite at their late grandmother's farm and find letters that rewrite their family history.", release_date: "2025-10-18", vote_average: 7.9, runtime: 115, genres: ["Drama"] },
  { id: 9, title: "Pixel Hearts", overview: "Two gamers who can't stand each other online keep meeting by accident in real life.", release_date: "2026-02-14", vote_average: 7.0, runtime: 98, genres: ["Romance", "Comedy"] },
  { id: 10, title: "Iron Monsoon", overview: "When a storm cuts off a mountain city, a retired soldier leads the rescue no one else will attempt.", release_date: "2026-08-21", vote_average: 7.3, runtime: 126, genres: ["Action", "Thriller"] },
  { id: 11, title: "Moonlight Market", overview: "An animated adventure about a girl who finds a night market where you pay with memories instead of money.", release_date: "2026-04-10", vote_average: 8.2, runtime: 94, genres: ["Animation", "Fantasy"] },
  { id: 12, title: "The Architect's Code", overview: "A brilliant coder discovers that the buildings in her city are hiding a message only she can read.", release_date: "2025-08-01", vote_average: 7.1, runtime: 121, genres: ["Mystery", "Science Fiction"] },
];

const mockCast = ["Amara Njoroge", "Daniel Ortiz", "Mei Tanaka", "Kofi Mensah", "Sara Lindqvist", "Ravi Patel"];

// Turns our simple mock movies into the same shape TMDB sends back
function toTmdbShape(movie) {
  return {
    ...movie,
    poster_path: null, // no real images in the starter
    backdrop_path: null,
    genres: movie.genres.map((name, index) => ({ id: index, name })),
    credits: { cast: mockCast.map((name, index) => ({ id: index, name })) },
    videos: { results: [] },
  };
}

// Shuffles the list a little so each row looks different
function rotate(list, steps) {
  return [...list.slice(steps), ...list.slice(0, steps)];
}

const allMovies = mockMovies.map(toTmdbShape);

// ---------------------------------------------------------------------------
// The functions the pages use. Replace the inside of each one with real API
// calls in Step 4. Keep the names and what they return the same.
// ---------------------------------------------------------------------------

export async function getTrending() {
  return allMovies; // TODO: fetch "/trending/movie/week" and return data.results
}

export async function getMovies(category) {
  const steps = { popular: 3, top_rated: 6, upcoming: 9, now_playing: 1 };
  return rotate(allMovies, steps[category] || 0); // TODO: fetch `/movie/${category}`
}

export async function searchMovies(query) {
  // TODO: fetch `/search/movie?query=${encodeURIComponent(query)}`
  return allMovies.filter((movie) => movie.title.toLowerCase().includes(query.toLowerCase()));
}

export async function getMovie(id) {
  // TODO: fetch `/movie/${id}?append_to_response=credits,videos`
  return allMovies.find((movie) => String(movie.id) === String(id)) || null;
}

// TMDB gives a short path like "/abc.jpg". This builds the full image link.
// (In the starter every path is null, so cards show a styled placeholder.)
export function imageUrl(path, size = "w500") {
  if (!path) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}
