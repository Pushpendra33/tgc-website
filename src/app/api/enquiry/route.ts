import { NextResponse } from "next/server";
import { z } from "zod";
import { newId, repo } from "@/lib/db";
import { notifyEnquiry } from "@/lib/notify";

export const dynamic = "force-dynamic";

const Body = z.object({
  kind: z.string().trim().min(2).max(40),
  name: z.string().trim().min(2, "Enter your name.").max(80),
  email: z.string().trim().email("Enter a valid email.").or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{9,15}$/, "Enter a valid mobile number."),
  date: z.string().max(20).optional(),
  guests: z.coerce.number().int().min(1).max(200).optional(),
  message: z.string().trim().max(1500).optional(),
  meta: z.record(z.string(), z.string().max(300)).optional(),
  website: z.string().max(0).optional(), // honeypot - real people leave it empty
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message || "Check the form and try again.",
      },
      { status: 400 },
    );
  }
  const { website: _hp, ...data } = parsed.data;
  const enquiry = {
    id: newId("ENQ"),
    ...data,
    createdAt: new Date().toISOString(),
  };
  try {
    await repo().insertEnquiry(enquiry);
    await notifyEnquiry(enquiry);
    return NextResponse.json({ ok: true, id: enquiry.id });
  } catch (err) {
    console.error("enquiry", err);
    return NextResponse.json(
      { error: "We couldn't send that. Please WhatsApp or email us instead." },
      { status: 500 },
    );
  }
}
