// app/not-found.js
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center text-center">
      <h1 className="text-7xl font-black text-brand">404</h1>
      <p className="mt-4 text-xl">Lost your way?</p>
      <p className="mt-2 text-gray-400">We couldn&apos;t find that page or movie.</p>
      <Link href="/" className="mt-8 rounded bg-white px-6 py-2 font-bold text-black">
        Back to Home
      </Link>
    </main>
  );
}
