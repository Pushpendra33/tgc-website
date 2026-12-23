import { NextResponse } from "next/server";
import { safeDbErrorMessage } from "@/lib/db";
import { sendRemindersForDate } from "@/lib/notify";
import { istNow } from "@/lib/time";

export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const auth = req.headers.get("authorization") || "";
  const admin = process.env.ADMIN_PASSWORD;
  const cron = process.env.CRON_SECRET;
  return Boolean((admin && auth === `Bearer ${admin}`) || (cron && auth === `Bearer ${cron}`));
}

export async function GET(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const today = istNow().date;
    const result = await sendRemindersForDate(today);
    return NextResponse.json({ ok: true, date: today, ...result });
  } catch (err) {
    console.error("reminders", err);
    return NextResponse.json({ error: `Reminder error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}
