import "server-only";
import { repo, type Booking, type MovieScreening } from "./db";
import { RESOURCE_CAPACITY, VENUE_CLOSE, VENUE_OPEN, type Claim, type Plan } from "./services";
import { istNow, weekdayOf } from "./time";

export interface SlotInfo {
  hour: number;
  available: boolean;
  /** Seats/heads still free across the whole slot (for shared claims). */
  remaining: number;
}

export interface MovieWithAvailability extends MovieScreening {
  bookedSeats: number;
  seatsLeft: number;
  bookable: boolean;
}

const MOVIE_CLAIMS: Claim[] = [
  { resource: "centre", mode: "exclusive" },
  { resource: "screen", mode: "exclusive" },
  { resource: "desks", mode: "exclusive" },
];

export async function movieReservations(date: string): Promise<Pick<Booking, "claims" | "persons" | "startHour" | "hours">[]> {
  const movies = await repo().moviesOnDate(date);
  return movies.map((m) => ({
    claims: MOVIE_CLAIMS,
    persons: 1,
    startHour: m.startHour,
    hours: m.hours,
  }));
}

export async function getUpcomingMoviesWithAvailability(fromDate?: string): Promise<MovieWithAvailability[]> {
  const now = istNow();
  const minDate = fromDate ?? now.date;
  const r = repo();
  const movies = await r.listMovies(minDate);
  return Promise.all(
    movies.map(async (m) => {
      const bookings = await r.activeBookingsForMovie(m.id);
      const bookedSeats = bookings.reduce((sum, b) => sum + b.persons, 0);
      const seatsLeft = Math.max(0, m.seats - bookedSeats);
      const past = m.date < now.date || (m.date === now.date && m.startHour <= now.hour);
      return {
        ...m,
        bookedSeats,
        seatsLeft,
        bookable: !past && seatsLeft > 0,
      };
    }),
  );
}

export function planWindow(plan: Plan) {
  return { open: plan.open ?? VENUE_OPEN, close: plan.close ?? VENUE_CLOSE };
}

export function planAllowsDate(plan: Plan, date: string): boolean {
  if (!plan.days) return true;
  return plan.days.includes(weekdayOf(date));
}

const covers = (b: Pick<Booking, "startHour" | "hours">, h: number) => b.startHour != null && b.startHour <= h && h < b.startHour + b.hours;

/**
 * Can `claims` for `persons` people fit over [start, start+hours) given the
 * existing bookings? Returns the seats left (Infinity if only exclusive claims) or -1 if blocked.
 * Rules, per part of the room:
 *  - an exclusive claim needs nobody else on that part
 *  - a shared claim is blocked by any exclusive claim, otherwise heads must fit capacity
 */
export function fit(claims: Claim[], persons: number, start: number, hours: number, others: Pick<Booking, "claims" | "persons" | "startHour" | "hours">[]): number {
  let remaining = Infinity;
  for (let h = start; h < start + hours; h++) {
    const here = others.filter((o) => covers(o, h));
    for (const c of claims) {
      const onPart = here.filter((o) => o.claims.some((oc) => oc.resource === c.resource));
      if (c.mode === "exclusive") {
        if (onPart.length) return -1;
        continue;
      }
      if (onPart.some((o) => o.claims.some((oc) => oc.resource === c.resource && oc.mode === "exclusive"))) return -1;
      const heads = onPart.reduce((n, o) => n + o.persons, 0);
      const left = RESOURCE_CAPACITY[c.resource] - heads;
      if (left < persons) return -1;
      remaining = Math.min(remaining, left);
    }
  }
  return remaining;
}

/** Availability for every possible start hour of a plan on a date. */
export async function getSlots(plan: Plan, date: string, hours: number, persons: number): Promise<SlotInfo[]> {
  if (plan.mode !== "slot" || !planAllowsDate(plan, date)) return [];
  const { open, close } = planWindow(plan);
  const now = istNow();
  const [bookings, movies] = await Promise.all([
    repo().activeOnDate(
      plan.claims.map((c) => c.resource),
      date,
    ),
    movieReservations(date),
  ]);
  const blockers = [...bookings, ...movies];
  const slots: SlotInfo[] = [];
  for (let start = open; start + hours <= close; start++) {
    const past = date < now.date || (date === now.date && start <= now.hour);
    const left = fit(plan.claims, persons, start, hours, blockers);
    slots.push({ hour: start, available: !past && left >= 0, remaining: left === Infinity ? 1 : Math.max(0, left) });
  }
  return slots;
}

export async function isSlotFree(plan: Plan, date: string, startHour: number, hours: number, persons: number) {
  const slots = await getSlots(plan, date, hours, persons);
  return slots.some((s) => s.hour === startHour && s.available);
}

/** Minutes a pending (unpaid) booking holds its slot while the customer pays. */
export const HOLD_MINUTES = 15;
