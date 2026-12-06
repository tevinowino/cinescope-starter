// app/category/[slug]/page.js
import { notFound } from "next/navigation";
import { Suspense } from "react";
import TitleBrowser from "@/components/TitleBrowser";
import { CATEGORY_PRESETS, categories } from "@/lib/tmdb";

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const name = categories[slug];

  if (!name) notFound(); // e.g. /category/banana

  return (
    <main className="px-6 pb-16 pt-28 md:px-12">
      <h1 className="mb-6 text-3xl font-bold">{name}</h1>
      <Suspense fallback={<p className="text-sm text-gray-400">Loading...</p>}>
        <TitleBrowser
          basePath={`/category/${slug}`}
          type="movie"
          preset={CATEGORY_PRESETS[slug]}
          searchParamsPromise={searchParams}
        />
      </Suspense>
    </main>
  );
}
