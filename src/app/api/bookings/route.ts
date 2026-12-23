import { NextResponse } from "next/server";
import { z } from "zod";
import { HOLD_MINUTES, isSlotFree, planAllowsDate } from "@/lib/booking";
import { confirmBooking, stillFits } from "@/lib/confirm";
import { evaluateCoupon } from "@/lib/coupons";
import { newId, newToken, repo, type Booking } from "@/lib/db";
import { createOrder, demoPayments, razorpayConfigured } from "@/lib/razorpay";
import { findPlan, quote } from "@/lib/services";
import { addDays, istNow, isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

const Body = z.object({
  planId: z.string().min(1),
  movieId: z.string().optional(),
  couponCode: z.string().trim().max(32).optional(),
  date: z.string().refine(isValidDate, "Pick a valid date."),
  startHour: z.number().int().min(0).max(23).nullable().optional(),
  hours: z.number().int().min(1).max(12).optional(),
  persons: z.number().int().min(1).max(50).optional(),
  months: z.number().int().min(1).max(12).optional(),
  customer: z.object({
    name: z.string().trim().min(2, "Enter your name.").max(80),
    email: z.string().trim().email("Enter a valid email."),
    phone: z
      .string()
      .trim()
      .regex(/^[+\d][\d\s-]{9,15}$/, "Enter a valid mobile number."),
    organisation: z.string().trim().max(120).optional(),
    notes: z.string().trim().max(500).optional(),
  }),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Check the form and try again.",
      },
      { status: 400 },
    );
  }
  const input = parsed.data;
  const found = findPlan(input.planId);
  if (!found)
    return NextResponse.json(
      { error: "That plan no longer exists." },
      { status: 400 },
    );
  const { service, plan } = found;

  const nowIst = istNow();
  const today = nowIst.date;
  let bookingDate = input.date;
  let bookingStartHour = plan.mode === "slot" ? (input.startHour ?? null) : null;
  let bookingHours = input.hours;
  let unitPriceOverride: number | undefined;
  let movieId: string | undefined;
  let movieTitle: string | undefined;

  if (plan.id === "movie-ticket") {
    if (!input.movieId)
      return NextResponse.json(
        { error: "Pick a movie screening first." },
        { status: 400 },
      );
    const r = repo();
    const movie = await r.getMovie(input.movieId);
    if (!movie)
      return NextResponse.json(
        { error: "That movie screening is no longer listed." },
        { status: 404 },
      );
    if (
      movie.date < today ||
      (movie.date === today && movie.startHour <= nowIst.hour)
    ) {
      return NextResponse.json(
        { error: "Showtime for this movie has already started." },
        { status: 400 },
      );
    }
    const requestedPersons = Math.max(
      plan.minPersons ?? 1,
      Math.min(plan.maxPersons ?? 20, Math.round(input.persons ?? 1)),
    );
    const active = await r.activeBookingsForMovie(movie.id);
    const takenSeats = active.reduce((sum, b) => sum + b.persons, 0);
    if (takenSeats + requestedPersons > movie.seats) {
      const left = Math.max(0, movie.seats - takenSeats);
      return NextResponse.json(
        {
          error:
            left > 0
              ? `Only ${left} seat${left === 1 ? "" : "s"} left for ${movie.title}.`
              : `House full for ${movie.title}.`,
        },
        { status: 409 },
      );
    }
    bookingDate = movie.date;
    bookingStartHour = movie.startHour;
    bookingHours = movie.hours;
    unitPriceOverride = movie.price;
    movieId = movie.id;
    movieTitle = movie.title;
  } else {
    if (bookingDate < today || bookingDate > addDays(today, 90)) {
      return NextResponse.json(
        { error: "Bookings open up to 90 days ahead." },
        { status: 400 },
      );
    }
    if (!planAllowsDate(plan, bookingDate)) {
      return NextResponse.json(
        { error: "This plan isn't available on that day." },
        { status: 400 },
      );
    }
  }

  const q = quote(plan, { ...input, hours: bookingHours, unitPriceOverride });
  const r = repo();
  let appliedCoupon: { code: string; discount: number } | null = null;
  let finalTax = q.tax;
  let finalAmount = q.total;

  if (input.couponCode) {
    const coupon = await r.getCouponByCode(input.couponCode);
    const usedCount = coupon ? await r.countCouponUses(coupon.code) : 0;
    const evalRes = evaluateCoupon(coupon, usedCount, {
      serviceId: service.id,
      subtotal: q.subtotal,
      today,
    });
    if (!evalRes.ok) {
      return NextResponse.json({ error: evalRes.error }, { status: 400 });
    }
    appliedCoupon = { code: evalRes.code, discount: evalRes.discount };
    finalTax = evalRes.tax;
    finalAmount = evalRes.total;
  }

  if (finalAmount > 0 && !razorpayConfigured() && !demoPayments()) {
    return NextResponse.json(
      {
        error:
          "Online payments aren't switched on yet. Please call or WhatsApp us to book.",
      },
      { status: 503 },
    );
  }

  if (plan.mode === "slot" && !movieId) {
    if (bookingStartHour == null)
      return NextResponse.json(
        { error: "Pick a start time." },
        { status: 400 },
      );
    if (
      !(await isSlotFree(plan, bookingDate, bookingStartHour, q.hours, q.persons))
    ) {
      return NextResponse.json(
        { error: "Someone just took that slot. Pick another time." },
        { status: 409 },
      );
    }
  }

  const now = new Date();
  const booking: Booking = {
    id: newId("TGC"),
    status: "pending",
    serviceId: service.id,
    serviceName: service.name,
    planId: plan.id,
    planLabel: movieTitle ? `${plan.label} (${movieTitle})` : plan.label,
    mode: plan.mode,
    claims: plan.claims,
    date: bookingDate,
    startHour: plan.mode === "slot" ? bookingStartHour : null,
    hours: q.hours,
    persons: q.persons,
    months:
      plan.unit === "per_person_month" ? Math.max(1, input.months ?? 1) : 1,
    lineLabel: q.lineLabel,
    subtotal: q.subtotal,
    ...(appliedCoupon
      ? { couponCode: appliedCoupon.code, discount: appliedCoupon.discount }
      : {}),
    tax: finalTax,
    amount: finalAmount,
    customer: input.customer,
    accessToken: newToken(),
    holdUntil: new Date(now.getTime() + HOLD_MINUTES * 60000).toISOString(),
    createdAt: now.toISOString(),
    ...(movieId ? { movieId, movieTitle } : {}),
    notifications: [],
  };

  try {
    await r.insertBooking(booking);
    if (!(await stillFits(booking))) {
      await r.updateBooking(booking.id, { status: "expired" });
      return NextResponse.json(
        { error: "Someone just took that slot. Pick another time." },
        { status: 409 },
      );
    }

    if (booking.amount === 0) {
      await confirmBooking(booking.id, {
        paymentId: `waived_${appliedCoupon?.code || "100pct"}`,
      });
      return NextResponse.json({
        bookingId: booking.id,
        token: booking.accessToken,
        amount: 0,
        free: true,
      });
    }

    if (demoPayments()) {
      return NextResponse.json({
        bookingId: booking.id,
        token: booking.accessToken,
        amount: booking.amount,
        demo: true,
      });
    }

    const order = await createOrder(booking.amount, booking.id, {
      booking_id: booking.id,
      service: `${service.name} - ${plan.label}`,
      date: booking.date,
      ...(appliedCoupon ? { coupon: appliedCoupon.code } : {}),
    });
    await r.updateBooking(booking.id, { razorpay: { orderId: order.id } });
    return NextResponse.json({
      bookingId: booking.id,
      token: booking.accessToken,
      amount: booking.amount,
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("create booking", err);
    return NextResponse.json(
      {
        error:
          "We couldn't start the payment. Try again, or WhatsApp us to book.",
      },
      { status: 500 },
    );
  }
}
