// app/watchlist/page.js
import WatchlistView from "@/components/WatchlistView";

export const metadata = { title: "My List · synox" };

export default function WatchlistPage() {
  return (
    <main className="px-6 pb-16 pt-28 md:px-12">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">My List</h1>
      <WatchlistView />
    </main>
  );
}
