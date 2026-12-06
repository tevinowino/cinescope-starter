// lib/images.js
//
// TMDB image links. Kept apart from lib/tmdb.js (which is server-only) so
// client components can import it too.
const TMDB_IMAGE_URL = "https://image.tmdb.org/t/p";

// TMDB gives a short path like "/abc.jpg". This builds the full image link,
// or null when the movie has no image.
export function imageUrl(path, size = "w500") {
  if (!path) return null;
  return `${TMDB_IMAGE_URL}/${size}${path}`;
}
