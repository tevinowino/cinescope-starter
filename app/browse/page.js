// app/browse/page.js
//
// Filtered browsing: pick movies or TV, then narrow by genre, year, minimum
// rating, sort order, or "coming soon only". See components/TitleBrowser.js.
import { Suspense } from "react";
import TitleBrowser from "@/components/TitleBrowser";

export default function BrowsePage({ searchParams }) {
  return (
    <main className="px-6 pb-16 pt-28 md:px-12">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Browse</h1>
      <Suspense fallback={<p className="text-sm text-gray-400">Loading...</p>}>
        <TitleBrowser basePath="/browse" searchParamsPromise={searchParams} />
      </Suspense>
    </main>
  );
}
