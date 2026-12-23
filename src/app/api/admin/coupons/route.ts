import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { newId, repo, safeDbErrorMessage, type Coupon } from "@/lib/db";
import { services } from "@/lib/services";
import { isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const pass = process.env.ADMIN_PASSWORD;
  const auth = req.headers.get("authorization") || "";
  return Boolean(pass && auth === `Bearer ${pass}`);
}

const VALID_SERVICES = new Set(services.map((s) => s.id));

const optionalPositiveInt = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
  z.number().int().min(1).max(100000).optional(),
);

const CouponFields = z
  .object({
    code: z
      .string()
      .trim()
      .transform((s) => s.toUpperCase())
      .refine(
        (s) => /^[A-Z0-9_-]{2,24}$/.test(s),
        "Code must be 2–24 letters, numbers, - or _.",
      ),
    type: z.enum(["percent", "flat"]),
    value: z.coerce.number().int().min(1, "Discount value must be at least 1.").max(50000),
    maxDiscount: optionalPositiveInt,
    minOrder: optionalPositiveInt,
    services: z
      .array(z.string())
      .optional()
      .transform((arr) =>
        arr ? arr.filter((id) => VALID_SERVICES.has(id)) : undefined,
      ),
    maxUses: optionalPositiveInt,
    expiresAt: z
      .string()
      .trim()
      .optional()
      .transform((s) => (s ? s : undefined))
      .refine((s) => !s || isValidDate(s), "Pick a valid expiry date."),
    active: z.boolean().default(true),
    note: z
      .string()
      .trim()
      .max(200)
      .optional()
      .transform((s) => (s ? s : undefined)),
  })
  .superRefine((d, ctx) => {
    if (d.type === "percent" && d.value > 100) {
      ctx.addIssue({
        code: "custom",
        message: "Percentage discount must be between 1% and 100%.",
      });
    }
  });

const UpdateCoupon = z.union([
  z.object({
    id: z.string().trim().min(1, "Missing coupon id."),
    toggleActive: z.boolean(),
  }),
  CouponFields.safeExtend({
    id: z.string().trim().min(1, "Missing coupon id."),
  }),
]);

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  try {
    const r = repo();
    const list = await r.listCoupons();
    const coupons = await Promise.all(
      list.map(async (c) => ({
        ...c,
        usedCount: await r.countCouponUses(c.code),
      })),
    );
    return NextResponse.json(
      { coupons },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("admin coupons list", err);
    return NextResponse.json(
      { error: `Database error: ${safeDbErrorMessage(err)}` },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  const parsed = CouponFields.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check coupon fields." },
      { status: 400 },
    );
  }
  const input = parsed.data;
  try {
    const r = repo();
    if (await r.getCouponByCode(input.code)) {
      return NextResponse.json(
        { error: `Coupon code ${input.code} already exists.` },
        { status: 409 },
      );
    }
    const coupon: Coupon = {
      id: newId("CPN"),
      code: input.code,
      type: input.type,
      value: input.value,
      ...(input.type === "percent" && input.maxDiscount != null
        ? { maxDiscount: input.maxDiscount }
        : {}),
      ...(input.minOrder != null ? { minOrder: input.minOrder } : {}),
      ...(input.services && input.services.length > 0
        ? { services: input.services }
        : {}),
      ...(input.maxUses != null ? { maxUses: input.maxUses } : {}),
      ...(input.expiresAt ? { expiresAt: input.expiresAt } : {}),
      active: input.active,
      ...(input.note ? { note: input.note } : {}),
      createdAt: new Date().toISOString(),
    };
    await r.insertCoupon(coupon);
    return NextResponse.json({ ok: true, coupon });
  } catch (err) {
    console.error("admin coupons create", err);
    return NextResponse.json(
      { error: `Database error: ${safeDbErrorMessage(err)}` },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  const parsed = UpdateCoupon.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Check coupon fields." },
      { status: 400 },
    );
  }
  try {
    const r = repo();
    const existing = await r.getCoupon(parsed.data.id);
    if (!existing) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }

    if ("toggleActive" in parsed.data) {
      const updated = await r.updateCoupon(existing.id, {
        code: existing.code,
        type: existing.type,
        value: existing.value,
        maxDiscount: existing.maxDiscount,
        minOrder: existing.minOrder,
        services: existing.services,
        maxUses: existing.maxUses,
        expiresAt: existing.expiresAt,
        active: parsed.data.toggleActive,
        note: existing.note,
      });
      return NextResponse.json({ ok: true, coupon: updated });
    }

    const input = parsed.data;
    const clash = await r.getCouponByCode(input.code);
    if (clash && clash.id !== existing.id) {
      return NextResponse.json(
        { error: `Coupon code ${input.code} is already used by another coupon.` },
        { status: 409 },
      );
    }

    const updated = await r.updateCoupon(existing.id, {
      code: input.code,
      type: input.type,
      value: input.value,
      maxDiscount: input.type === "percent" ? input.maxDiscount : undefined,
      minOrder: input.minOrder,
      services: input.services,
      maxUses: input.maxUses,
      expiresAt: input.expiresAt,
      active: input.active,
      note: input.note,
    });
    return NextResponse.json({ ok: true, coupon: updated });
  } catch (err) {
    console.error("admin coupons update", err);
    return NextResponse.json(
      { error: `Database error: ${safeDbErrorMessage(err)}` },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Missing coupon id." }, { status: 400 });
  }
  try {
    const ok = await repo().deleteCoupon(id);
    if (!ok) {
      return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin coupons delete", err);
    return NextResponse.json(
      { error: `Database error: ${safeDbErrorMessage(err)}` },
      { status: 500 },
    );
  }
}
