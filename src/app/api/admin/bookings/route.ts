import { NextResponse } from "next/server";
import { z } from "zod";
import { repo, safeDbErrorMessage, type Booking } from "@/lib/db";
import { notifyBookingCancelled } from "@/lib/notify";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const pass = process.env.ADMIN_PASSWORD;
  const auth = req.headers.get("authorization") || "";
  return Boolean(pass && auth === `Bearer ${pass}`);
}

const stripToken = ({ accessToken: _t, ...b }: Booking) => b;

/** Protected by ADMIN_PASSWORD (sent as a Bearer token from /admin). */
export async function GET(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  try {
    const [bookings, enquiries] = await Promise.all([repo().listBookings(300), repo().listEnquiries(300)]);
    return NextResponse.json({
      bookings: bookings.map(stripToken),
      enquiries,
    });
  } catch (err) {
    console.error("admin bookings", err);
    return NextResponse.json({ error: `Database error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}

const CancelBody = z.object({
  id: z.string().trim().min(1, "Missing booking id."),
  reason: z.string().trim().max(300).optional(),
});

/** Cancel an active/pending booking from /admin so its time slot is released for other bookings. */
export async function PATCH(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  const parsed = CancelBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid request." }, { status: 400 });
  }
  const { id, reason } = parsed.data;
  try {
    const r = repo();
    const b = await r.getBooking(id);
    if (!b) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    if (b.status === "cancelled") {
      return NextResponse.json({ ok: true, booking: stripToken(b) });
    }
    if (b.status !== "confirmed" && b.status !== "pending") {
      return NextResponse.json({ error: "Only pending or confirmed bookings can be cancelled." }, { status: 400 });
    }
    const wasConfirmed = b.status === "confirmed";
    const updated = await r.updateBooking(id, {
      status: "cancelled",
      cancelledAt: new Date().toISOString(),
      ...(reason ? { cancelReason: reason } : {}),
    });
    if (updated && wasConfirmed) {
      await notifyBookingCancelled(updated, reason);
    }
    return NextResponse.json({ ok: true, booking: updated ? stripToken(updated) : null });
  } catch (err) {
    console.error("admin cancel booking", err);
    return NextResponse.json({ error: `Database error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}
