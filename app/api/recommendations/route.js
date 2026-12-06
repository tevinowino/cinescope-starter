// app/api/recommendations/route.js
//
// Candidates for the "Picked for You" row:
//   GET /api/recommendations?genres=Action,Drama&cast=287,819
// The visitor's library never leaves their browser; only the favourite genre
// names and actor ids it was reduced to are sent here.
import { NextResponse } from "next/server";
import { getPersonalizedPicks } from "@/lib/tmdb";

const MAX_GENRES = 3;
const MAX_ACTORS = 5;

function listParam(searchParams, name) {
  return (searchParams.get(name) ?? "").split(",").map((value) => value.trim()).filter(Boolean);
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const genreNames = listParam(searchParams, "genres").map((name) => name.slice(0, 40)).slice(0, MAX_GENRES);
  const actorIds = listParam(searchParams, "cast").map(Number).filter(Number.isInteger).slice(0, MAX_ACTORS);

  if (genreNames.length === 0 && actorIds.length === 0) {
    return NextResponse.json({ results: [] });
  }

  try {
    return NextResponse.json({ results: await getPersonalizedPicks({ genreNames, actorIds }) });
  } catch (error) {
    return NextResponse.json({ error: error?.message || "Failed to load picks" }, { status: 500 });
  }
}
