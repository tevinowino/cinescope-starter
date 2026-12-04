// app/layout.js
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata = {
  title: "CineScope",
  description: "Discover and search movies",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
        <footer className="px-6 py-10 text-center text-xs text-gray-500">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </footer>
      </body>
    </html>
  );
}
