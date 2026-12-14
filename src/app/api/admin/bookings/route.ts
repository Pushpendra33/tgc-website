import { NextResponse } from "next/server";
import { repo, safeDbErrorMessage } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Protected by ADMIN_PASSWORD (sent as a Bearer token from /admin). */
export async function GET(req: Request) {
  const pass = process.env.ADMIN_PASSWORD;
  const auth = req.headers.get("authorization") || "";
  if (!pass || auth !== `Bearer ${pass}`) return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  try {
    const [bookings, enquiries] = await Promise.all([repo().listBookings(300), repo().listEnquiries(300)]);
    return NextResponse.json({
      bookings: bookings.map(({ accessToken: _t, ...b }) => b),
      enquiries,
    });
  } catch (err) {
    console.error("admin bookings", err);
    return NextResponse.json({ error: `Database error: ${safeDbErrorMessage(err)}` }, { status: 500 });
  }
}
