// app/offline/page.js
//
// What the service worker shows when a page is requested with no connection
// and is not in the cache. Static, so it can be cached when the app installs.
import Link from "next/link";

export const metadata = { title: "Offline · synox" };

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold">You&apos;re offline</h1>
      <p className="mt-3 max-w-sm text-gray-400">
        synox needs a connection to load movies and play video. Pages you have already opened may still work.
      </p>
      <Link href="/" className="mt-8 rounded-full bg-white px-6 py-2 text-sm font-bold text-black">
        Try again
      </Link>
    </main>
  );
}
