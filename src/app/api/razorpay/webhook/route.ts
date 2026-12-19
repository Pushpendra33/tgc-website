import { NextResponse } from "next/server";
import { confirmBooking, failBooking } from "@/lib/confirm";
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

  let event: {
    event: string;
    payload?: {
      payment?: {
        entity?: {
          id: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          error_description?: string;
          error_reason?: string;
        };
      };
    };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ ok: true });

  const b = await repo().findByOrderId(payment.order_id);
  if (!b) return NextResponse.json({ ok: true });

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const expectedPaise = Math.round(b.amount * 100);
    if ((payment.amount != null && payment.amount !== expectedPaise) || (payment.currency && payment.currency !== "INR")) {
      return NextResponse.json({ error: "amount mismatch" }, { status: 400 });
    }
    await confirmBooking(b.id, { orderId: payment.order_id, paymentId: payment.id });
  } else if (event.event === "payment.failed" && b.status === "pending") {
    const reason = payment.error_description || payment.error_reason || "Payment failed at Razorpay.";
    await failBooking(b.id, reason, { orderId: payment.order_id, paymentId: payment.id });
  }
  return NextResponse.json({ ok: true });
}
