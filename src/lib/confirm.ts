import "server-only";
import { repo, type Booking } from "./db";
import { notifyBookingConfirmed, notifyBookingFailed } from "./notify";
import { fit, movieReservations } from "./booking";

/**
 * Mark a booking paid and send confirmations. Idempotent: the browser
 * callback and the Razorpay webhook can both call this safely.
 */
export async function confirmBooking(bookingId: string, payment: { orderId?: string; paymentId: string; signature?: string }) {
  const r = repo();
  const b = await r.getBooking(bookingId);
  if (!b) return null;
  if (b.status === "confirmed") return b;
  const updated = await r.updateBooking(bookingId, {
    status: "confirmed",
    confirmedAt: new Date().toISOString(),
    razorpay: { ...b.razorpay, ...payment },
  });
  if (updated) await notifyBookingConfirmed(updated);
  return updated;
}

/**
 * Mark a pending booking failed and notify the customer + admin once.
 * Never overwrites a confirmed or already-failed booking.
 */
export async function failBooking(bookingId: string, reason?: string, payment?: { orderId?: string; paymentId?: string }) {
  const r = repo();
  const b = await r.getBooking(bookingId);
  if (!b || b.status !== "pending") return b;
  const updated = await r.updateBooking(bookingId, {
    status: "failed",
    ...(payment ? { razorpay: { ...b.razorpay, ...payment } } : {}),
  });
  if (updated) await notifyBookingFailed(updated, reason);
  return updated;
}

/**
 * After inserting a pending booking, make sure no earlier booking grabbed an
 * overlapping part of the room in the meantime (two people paying at once).
 * Returns true if this booking still fits.
 */
export async function stillFits(b: Booking): Promise<boolean> {
  if (b.mode !== "slot" || b.startHour == null) return true;
  const r = repo();
  if (b.movieId) {
    const movie = await r.getMovie(b.movieId);
    if (!movie) return false;
    const earlier = (await r.activeBookingsForMovie(b.movieId)).filter(
      (o) => o.id !== b.id && (o.createdAt < b.createdAt || (o.createdAt === b.createdAt && o.id < b.id)),
    );
    const usedSeats = earlier.reduce((sum, o) => sum + o.persons, 0);
    return usedSeats + b.persons <= movie.seats;
  }
  const [others, movies] = await Promise.all([
    r.activeOnDate(b.claims.map((c) => c.resource), b.date),
    movieReservations(b.date),
  ]);
  const prior = others.filter((o) => o.id !== b.id && (o.createdAt < b.createdAt || (o.createdAt === b.createdAt && o.id < b.id)));
  return fit(b.claims, b.persons, b.startHour, b.hours, [...prior, ...movies]) >= 0;
}
