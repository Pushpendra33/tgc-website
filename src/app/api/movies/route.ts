import { NextResponse } from "next/server";
import { getUpcomingMoviesWithAvailability } from "@/lib/booking";
import { classifyDbError } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const movies = await getUpcomingMoviesWithAvailability();
    return NextResponse.json({ movies }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("movies", err);
    return NextResponse.json(
      { error: "Couldn't load scheduled movies.", code: classifyDbError(err) },
      { status: 500 },
    );
  }
}
