// app/api/tv/[id]/season/[season]/route.js
import { NextResponse } from "next/server";
import { getTVSeason } from "@/lib/tmdb";

export async function GET(_request, { params }) {
  const { id, season } = await params;

  if (!/^\d+$/.test(String(id)) || !/^\d+$/.test(String(season))) {
    return NextResponse.json({ error: "Invalid show or season id" }, { status: 400 });
  }

  try {
    const seasonData = await getTVSeason(id, season);
    if (!seasonData) {
      return NextResponse.json({ error: "Season not found" }, { status: 404 });
    }
    return NextResponse.json(seasonData);
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Failed to load season episodes" },
      { status: 500 }
    );
  }
}
