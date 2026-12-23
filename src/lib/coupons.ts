import type { Coupon } from "./db";
import { GST_PERCENT, inr } from "./services";

export interface CouponEvaluation {
  ok: true;
  code: string;
  type: Coupon["type"];
  value: number;
  label: string;
  discount: number;
  subtotal: number;
  discountedSubtotal: number;
  tax: number;
  total: number;
}

export function couponLabel(c: Pick<Coupon, "type" | "value" | "maxDiscount">): string {
  if (c.type === "percent") {
    return c.maxDiscount
      ? `${c.value}% off (up to ${inr(c.maxDiscount)})`
      : `${c.value}% off`;
  }
  return `${inr(c.value)} off`;
}

export function evaluateCoupon(
  coupon: Coupon | null,
  usedCount: number,
  opts: { serviceId: string; subtotal: number; today: string },
): CouponEvaluation | { ok: false; error: string } {
  if (
    !coupon ||
    !coupon.active ||
    (coupon.expiresAt && opts.today > coupon.expiresAt) ||
    (coupon.services &&
      coupon.services.length > 0 &&
      !coupon.services.includes(opts.serviceId)) ||
    (coupon.maxUses && usedCount >= coupon.maxUses)
  ) {
    return {
      ok: false,
      error: "Invalid coupon code. Please remove it to continue.",
    };
  }
  if (coupon.minOrder && opts.subtotal < coupon.minOrder) {
    return {
      ok: false,
      error: `Minimum booking amount of ${inr(coupon.minOrder)} required. Remove it or add more hours/seats.`,
    };
  }

  let raw =
    coupon.type === "percent"
      ? Math.round((opts.subtotal * coupon.value) / 100)
      : coupon.value;
  if (coupon.type === "percent" && coupon.maxDiscount) {
    raw = Math.min(raw, coupon.maxDiscount);
  }
  const discount = Math.max(0, Math.min(raw, opts.subtotal));
  const discountedSubtotal = opts.subtotal - discount;
  const tax = Math.round((discountedSubtotal * GST_PERCENT) / 100);
  const total = discountedSubtotal + tax;

  return {
    ok: true,
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    label: couponLabel(coupon),
    discount,
    subtotal: opts.subtotal,
    discountedSubtotal,
    tax,
    total,
  };
}
