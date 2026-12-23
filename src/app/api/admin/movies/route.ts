import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { fit, getUpcomingMoviesWithAvailability, movieReservations } from "@/lib/booking";
import { newId, repo, safeDbErrorMessage, type MovieScreening } from "@/lib/db";
import { VENUE_CLOSE, VENUE_OPEN } from "@/lib/services";
import { addDays, istNow, isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const pass = process.env.ADMIN_PASSWORD;
  const auth = req.headers.get("authorization") || "";
  return Boolean(pass && auth === `Bearer ${pass}`);
}

const CreateMovie = z.object({
  title: z.string().trim().min(2, "Enter the movie name.").max(120),
  series: z.string().trim().max(60).optional(),
  description: z.string().trim().max(400).optional(),
  date: z.string().refine(isValidDate, "Pick a valid date."),
  startHour: z.coerce.number().int().min(VENUE_OPEN).max(VENUE_CLOSE - 1),
  hours: z.coerce.number().int().min(1).max(6).default(3),
  price: z.coerce.number().int().min(1).max(5000).default(100),
  seats: z.coerce.number().int().min(1).max(30).default(20),
});

export async function GET(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  try {
    const movies = await getUpcomingMoviesWithAvailability("2025-01-01");
    return NextResponse.json({ movies });
  } catch (err) {
    console.error("admin movies list", err);
    return NextResponse.json({ error: `Database error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const parsed = CreateMovie.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check movie details." }, { status: 400 });
  }
  const input = parsed.data;
  const now = istNow();
  if (input.date < now.date || input.date > addDays(now.date, 90)) {
    return NextResponse.json({ error: "Screenings can be scheduled from today up to 90 days ahead." }, { status: 400 });
  }
  if (input.startHour + input.hours > VENUE_CLOSE) {
    return NextResponse.json({ error: `Screening must end by ${VENUE_CLOSE}:00 (11 PM).` }, { status: 400 });
  }
  if (input.date === now.date && input.startHour <= now.hour) {
    return NextResponse.json({ error: "Pick a future start time for today." }, { status: 400 });
  }

  try {
    const r = repo();
    const [existingBookings, existingMovies] = await Promise.all([
      r.activeOnDate(["centre", "screen", "desks"], input.date),
      movieReservations(input.date),
    ]);
    const free = fit(
      [
        { resource: "centre", mode: "exclusive" },
        { resource: "screen", mode: "exclusive" },
        { resource: "desks", mode: "exclusive" },
      ],
      1,
      input.startHour,
      input.hours,
      [...existingBookings, ...existingMovies],
    );
    if (free < 0) {
      return NextResponse.json({ error: "That time slot is already booked or has another screening." }, { status: 409 });
    }

    const movie: MovieScreening = {
      id: newId("MOV"),
      title: input.title,
      ...(input.series ? { series: input.series } : {}),
      ...(input.description ? { description: input.description } : {}),
      date: input.date,
      startHour: input.startHour,
      hours: input.hours,
      price: input.price,
      seats: input.seats,
      createdAt: new Date().toISOString(),
    };
    await r.insertMovie(movie);
    return NextResponse.json({ ok: true, movie });
  } catch (err) {
    console.error("admin movies create", err);
    return NextResponse.json({ error: `Database error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Missing movie id." }, { status: 400 });
  try {
    const r = repo();
    const active = await r.activeBookingsForMovie(id);
    if (active.length > 0) {
      return NextResponse.json({ error: "Cannot delete a screening that already has active bookings." }, { status: 409 });
    }
    const ok = await r.deleteMovie(id);
    if (!ok) return NextResponse.json({ error: "Movie screening not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin movies delete", err);
    return NextResponse.json({ error: `Database error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}
