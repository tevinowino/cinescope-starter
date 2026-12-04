// components/Navbar.js
import Link from "next/link";
import { categories } from "@/lib/tmdb";

export default function Navbar() {
  return (
    <nav className="fixed top-0 z-50 flex w-full flex-wrap items-center gap-x-6 gap-y-2 bg-linear-to-b from-black to-transparent px-6 py-4 md:px-12">
      <Link href="/" className="text-3xl font-black text-brand">
        CINESCOPE
      </Link>

      <div className="flex gap-4 text-sm text-gray-300">
        {Object.entries(categories).map(([slug, name]) => (
          <Link key={slug} href={`/category/${slug}`} className="hover:text-white">
            {name}
          </Link>
        ))}
      </div>

      <form action="/search" className="ml-auto">
        <input
          name="q"
          placeholder="Search movies"
          className="w-40 rounded border border-gray-600 bg-black/70 px-3 py-1.5 text-sm outline-none focus:border-white md:w-64"
        />
      </form>
    </nav>
  );
}
