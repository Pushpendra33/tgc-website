import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluateCoupon } from "@/lib/coupons";
import { repo, safeDbErrorMessage } from "@/lib/db";
import { findPlan, quote } from "@/lib/services";
import { istNow } from "@/lib/time";

export const dynamic = "force-dynamic";

const Body = z.object({
  code: z.string().trim().min(1, "Enter a coupon code.").max(32),
  planId: z.string().min(1),
  movieId: z.string().optional(),
  hours: z.number().int().min(1).max(12).optional(),
  persons: z.number().int().min(1).max(50).optional(),
  months: z.number().int().min(1).max(12).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Enter a coupon code." },
      { status: 400 },
    );
  }
  const input = parsed.data;
  const found = findPlan(input.planId);
  if (!found) {
    return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
  }
  const { service, plan } = found;

  try {
    const r = repo();
    let movieHours = input.hours;
    let unitPriceOverride: number | undefined;
    if (plan.id === "movie-ticket" && input.movieId) {
      const movie = await r.getMovie(input.movieId);
      if (movie) {
        movieHours = movie.hours;
        unitPriceOverride = movie.price;
      }
    }
    const q = quote(plan, {
      hours: movieHours,
      persons: input.persons,
      months: input.months,
      unitPriceOverride,
    });
    const coupon = await r.getCouponByCode(input.code);
    const usedCount = coupon ? await r.countCouponUses(coupon.code) : 0;
    const result = evaluateCoupon(coupon, usedCount, {
      serviceId: service.id,
      subtotal: q.subtotal,
      today: istNow().date,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("validate coupon", err);
    return NextResponse.json(
      { error: `Could not check coupon: ${safeDbErrorMessage(err)}` },
      { status: 500 },
    );
  }
}
