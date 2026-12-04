// app/loading.js
// Shown while a page is waiting for its data.
export default function Loading() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-700 border-t-brand" />
    </main>
  );
}
