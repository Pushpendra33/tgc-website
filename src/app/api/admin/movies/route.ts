import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { fit, getUpcomingMoviesWithAvailability, movieReservations } from "@/lib/booking";
import { newId, repo, safeDbErrorMessage, type MovieScreening } from "@/lib/db";
import { findPlan, VENUE_CLOSE, VENUE_OPEN, type Claim } from "@/lib/services";
import { addDays, istNow, isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const pass = process.env.ADMIN_PASSWORD;
  const auth = req.headers.get("authorization") || "";
  return Boolean(pass && auth === `Bearer ${pass}`);
}

const MOVIE_CLAIMS: Claim[] = [
  { resource: "centre", mode: "exclusive" },
  { resource: "screen", mode: "exclusive" },
  { resource: "desks", mode: "exclusive" },
];

const MovieFields = z.object({
  title: z.string().trim().min(2, "Enter the movie name.").max(120),
  series: z.string().trim().max(60).optional(),
  description: z.string().trim().max(400).optional(),
  date: z.string().refine(isValidDate, "Pick a valid date."),
  startHour: z.coerce.number().int().min(VENUE_OPEN).max(VENUE_CLOSE - 1),
  hours: z.coerce.number().int().min(1).max(6).default(3),
  price: z.coerce.number().int().min(1).max(5000).default(100),
  seats: z.coerce.number().int().min(1).max(30).default(20),
});

const UpdateMovie = MovieFields.extend({
  id: z.string().trim().min(1, "Missing movie id."),
});

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  try {
    const slotsDate = req.nextUrl.searchParams.get("slotsDate");
    if (slotsDate) {
      if (!isValidDate(slotsDate)) {
        return NextResponse.json({ error: "Pick a valid date." }, { status: 400 });
      }
      const hours = Math.min(6, Math.max(1, Number(req.nextUrl.searchParams.get("hours")) || 3));
      const excludeId = req.nextUrl.searchParams.get("excludeId") || undefined;
      const r = repo();
      const [bookings, dayMovies] = await Promise.all([
        r.activeOnDate(slotsDate),
        r.moviesOnDate(slotsDate),
      ]);
      const blockers = [
        ...bookings.filter((b) => !excludeId || b.movieId !== excludeId),
        ...dayMovies
          .filter((m) => m.id !== excludeId)
          .map((m) => ({
            serviceId: "movie",
            claims: MOVIE_CLAIMS,
            persons: 1,
            startHour: m.startHour,
            hours: m.hours,
          })),
      ];
      const now = istNow();
      const slots: { hour: number; available: boolean }[] = [];
      for (let start = VENUE_OPEN; start + hours <= VENUE_CLOSE; start++) {
        const past = slotsDate < now.date || (slotsDate === now.date && start <= now.hour);
        const free = fit(MOVIE_CLAIMS, 1, start, hours, blockers, "movie");
        slots.push({ hour: start, available: !past && free >= 0 });
      }
      return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
    }

    const movies = await getUpcomingMoviesWithAvailability("2025-01-01");
    return NextResponse.json({ movies }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("admin movies list", err);
    return NextResponse.json({ error: `Database error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const parsed = MovieFields.safeParse(await req.json().catch(() => null));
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
      r.activeOnDate(input.date),
      movieReservations(input.date),
    ]);
    const free = fit(
      MOVIE_CLAIMS,
      1,
      input.startHour,
      input.hours,
      [...existingBookings, ...existingMovies],
      "movie",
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

export async function PATCH(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const parsed = UpdateMovie.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check movie details." }, { status: 400 });
  }
  const input = parsed.data;
  if (input.startHour + input.hours > VENUE_CLOSE) {
    return NextResponse.json({ error: `Screening must end by ${VENUE_CLOSE}:00 (11 PM).` }, { status: 400 });
  }

  try {
    const r = repo();
    const existing = await r.getMovie(input.id);
    if (!existing) return NextResponse.json({ error: "Movie screening not found." }, { status: 404 });

    const now = istNow();
    const scheduleChanged =
      input.date !== existing.date ||
      input.startHour !== existing.startHour ||
      input.hours !== existing.hours;
    if (scheduleChanged) {
      if (input.date < now.date || input.date > addDays(now.date, 90)) {
        return NextResponse.json({ error: "Screenings can be scheduled from today up to 90 days ahead." }, { status: 400 });
      }
      if (input.date === now.date && input.startHour <= now.hour) {
        return NextResponse.json({ error: "Pick a future start time for today." }, { status: 400 });
      }
    }

    const activeForMovie = await r.activeBookingsForMovie(existing.id);
    const bookedSeats = activeForMovie.reduce((sum, b) => sum + b.persons, 0);
    if (input.seats < bookedSeats) {
      return NextResponse.json(
        { error: `Cannot reduce seats below ${bookedSeats} already booked.` },
        { status: 409 },
      );
    }

    const [dayBookings, dayMovies] = await Promise.all([
      r.activeOnDate(input.date),
      r.moviesOnDate(input.date),
    ]);
    const blockers = [
      ...dayBookings.filter((b) => b.movieId !== existing.id),
      ...dayMovies
        .filter((m) => m.id !== existing.id)
        .map((m) => ({
          serviceId: "movie",
          claims: MOVIE_CLAIMS,
          persons: 1,
          startHour: m.startHour,
          hours: m.hours,
        })),
    ];
    const free = fit(MOVIE_CLAIMS, 1, input.startHour, input.hours, blockers, "movie");
    if (free < 0) {
      return NextResponse.json(
        { error: "That time slot overlaps with another booking or movie screening." },
        { status: 409 },
      );
    }

    const updated = await r.updateMovie(existing.id, {
      title: input.title,
      series: input.series || undefined,
      description: input.description || undefined,
      date: input.date,
      startHour: input.startHour,
      hours: input.hours,
      price: input.price,
      seats: input.seats,
    });
    const baseLabel = findPlan("movie-ticket")?.plan.label ?? "Scheduled movie (per seat)";
    await r.syncMovieBookings(existing.id, {
      date: input.date,
      startHour: input.startHour,
      hours: input.hours,
      movieTitle: input.title,
      planLabel: `${baseLabel} (${input.title})`,
    });
    return NextResponse.json({ ok: true, movie: updated });
  } catch (err) {
    console.error("admin movies update", err);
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
