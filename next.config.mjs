/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The whole stylesheet is ~10 KB: inlining it removes a render-blocking request.
  experimental: { inlineCss: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Only TMDB's image server and YouTube thumbnails are optimised; TMDB images
  // never change under a given path, so they can be cached for a long time.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "image.tmdb.org" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
    qualities: [70, 75],
    formats: ["image/avif", "image/webp"],
    // Fewer candidate widths keeps every <img srcset> (there are ~150 on the home page) short.
    deviceSizes: [640, 828, 1080, 1280, 1920],
    imageSizes: [112, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
};

export default nextConfig;
