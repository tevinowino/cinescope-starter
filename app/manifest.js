// app/manifest.js
//
// Web app manifest: what makes synox installable on Android, Windows, macOS,
// ChromeOS and (via "Add to Home Screen") iOS. Colours match the page so the
// splash screen and title bar blend in.
export default function manifest() {
  return {
    name: "synox",
    short_name: "synox",
    description: "Discover, track and watch movies and series.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#1c1c1e",
    theme_color: "#1c1c1e",
    categories: ["entertainment", "video"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "My List", url: "/watchlist", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Coming Soon", url: "/category/upcoming", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
