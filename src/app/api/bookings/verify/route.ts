import { NextResponse } from "next/server";
import { z } from "zod";
import { confirmBooking, failBooking } from "@/lib/confirm";
import { repo } from "@/lib/db";
import { demoPayments, verifyPaymentSignature } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

const Body = z.object({
  bookingId: z.string(),
  token: z.string(),
  razorpay_order_id: z.string().optional(),
  razorpay_payment_id: z.string().optional(),
  razorpay_signature: z.string().optional(),
  demo: z.boolean().optional(),
  failed: z.boolean().optional(),
  reason: z.string().max(300).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const p = parsed.data;
  const b = await repo().getBooking(p.bookingId);
  if (!b || b.accessToken !== p.token) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

  if (b.status === "confirmed") return NextResponse.json({ ok: true, bookingId: b.id });

  if (p.failed) {
    await failBooking(b.id, p.reason || "Payment failed at checkout.");
    return NextResponse.json({ ok: false, failed: true });
  }

  if (p.demo) {
    if (!demoPayments()) return NextResponse.json({ error: "Demo payments are off." }, { status: 403 });
    const done = await confirmBooking(b.id, { paymentId: `demo_${Date.now()}` });
    return NextResponse.json({ ok: true, bookingId: done?.id });
  }

  if (!p.razorpay_order_id || !p.razorpay_payment_id || !p.razorpay_signature) {
    return NextResponse.json({ error: "Payment details missing." }, { status: 400 });
  }
  if (b.razorpay?.orderId !== p.razorpay_order_id || !verifyPaymentSignature(p.razorpay_order_id, p.razorpay_payment_id, p.razorpay_signature)) {
    await failBooking(b.id, "Payment signature verification failed.", { orderId: p.razorpay_order_id, paymentId: p.razorpay_payment_id });
    return NextResponse.json({ error: "We couldn't verify this payment. If money was deducted, it will be refunded automatically by Razorpay." }, { status: 400 });
  }
  const done = await confirmBooking(b.id, {
    orderId: p.razorpay_order_id,
    paymentId: p.razorpay_payment_id,
    signature: p.razorpay_signature,
  });
  return NextResponse.json({ ok: true, bookingId: done?.id });
}
