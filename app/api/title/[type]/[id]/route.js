// app/api/title/[type]/[id]/route.js
//
// Details for the title pop-up: GET /api/title/movie/550 or /api/title/tv/1396.
import { NextResponse } from "next/server";
import { getMovie, getTVShow } from "@/lib/tmdb";
import { summarizeTitle } from "@/lib/titleSummary";

export async function GET(_request, { params }) {
  const { type, id } = await params;

  if (!["movie", "tv"].includes(type) || !/^\d+$/.test(String(id))) {
    return NextResponse.json({ error: "Invalid title" }, { status: 400 });
  }

  try {
    const details = type === "tv" ? await getTVShow(id) : await getMovie(id);
    if (!details) return NextResponse.json({ error: "Title not found" }, { status: 404 });
    return NextResponse.json(summarizeTitle(details, type));
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to load title" }, { status: 500 });
  }
}
