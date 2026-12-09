import { NextResponse } from "next/server";
import { confirmBooking } from "@/lib/confirm";
import { repo } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

/**
 * Razorpay Dashboard → Settings → Webhooks → add
 *   URL:    https://tgc.techeve.in/api/razorpay/webhook
 *   Events: payment.captured, order.paid, payment.failed
 *   Secret: same value as RAZORPAY_WEBHOOK_SECRET
 * This confirms bookings even if the guest closes the tab right after paying.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(raw, sig)) return NextResponse.json({ error: "bad signature" }, { status: 401 });

  const event = JSON.parse(raw) as {
    event: string;
    payload: { payment?: { entity: { id: string; order_id: string } } };
  };
  const payment = event.payload.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ ok: true });

  const b = await repo().findByOrderId(payment.order_id);
  if (!b) return NextResponse.json({ ok: true });

  if (event.event === "payment.captured" || event.event === "order.paid") {
    await confirmBooking(b.id, { orderId: payment.order_id, paymentId: payment.id });
  } else if (event.event === "payment.failed" && b.status === "pending") {
    await repo().updateBooking(b.id, { status: "failed" });
  }
  return NextResponse.json({ ok: true });
}
