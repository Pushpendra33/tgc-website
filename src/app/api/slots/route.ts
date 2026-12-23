import { NextResponse, type NextRequest } from "next/server";
import { getSlots, planAllowsDate } from "@/lib/booking";
import { classifyDbError } from "@/lib/db";
import { findPlan, planHours, planPersons } from "@/lib/services";
import { isValidDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const found = findPlan(sp.get("plan") || "");
  const date = sp.get("date") || "";
  if (!found || !isValidDate(date)) return NextResponse.json({ error: "Pick a space and a valid date." }, { status: 400 });
  const { plan } = found;
  if (plan.mode !== "slot") return NextResponse.json({ slots: [], mode: "package" });
  if (!planAllowsDate(plan, date)) {
    return NextResponse.json({ slots: [], closed: true, reason: plan.days?.length === 2 ? "This plan is for Saturdays and Sundays." : "This plan runs Monday to Friday." });
  }
  try {
    const hours = planHours(plan, Number(sp.get("hours")));
    const persons = planPersons(plan, Number(sp.get("persons")));
    const slots = await getSlots(plan, date, hours, persons);
    return NextResponse.json(
      { slots, hours, persons },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("slots", err);
    return NextResponse.json(
      { error: "Couldn't load slots. Try again in a moment.", code: classifyDbError(err) },
      { status: 500 },
    );
  }
}
