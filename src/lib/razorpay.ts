import "server-only";
import crypto from "node:crypto";
import Razorpay from "razorpay";

export function razorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

/** Demo mode lets you click through the booking flow locally without real payments. Never enable on production. */
export function demoPayments(): boolean {
  return !razorpayConfigured() && process.env.BOOKING_DEMO_MODE === "true";
}

let client: Razorpay | null = null;
function rzp(): Razorpay {
  if (!client) {
    client = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
  }
  return client;
}

export async function createOrder(amountInr: number, receipt: string, notes: Record<string, string>) {
  const order = await rzp().orders.create({
    amount: Math.round(amountInr * 100), // paise
    currency: "INR",
    receipt,
    notes,
  });
  return { id: order.id as string, amount: Number(order.amount), currency: order.currency as string };
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/** Checkout success handler signature: HMAC_SHA256(order_id|payment_id, key_secret). */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return safeEqual(expected, signature);
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}
