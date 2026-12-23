import type { Metadata } from "next";
import Link from "next/link";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Book Online - Coworking, Gaming, Studio & Meeting Room",
  description:
    "Book a coworking desk, gaming slot, podcast studio, meeting room or movie screening at TGC Jaipur. Pay with UPI or card, instant confirmation.",
  path: "/book",
  keywords: [
    "book coworking space Jaipur online",
    "book table tennis Jaipur",
    "book podcast studio Jaipur",
  ],
});

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; movie?: string }>;
}) {
  const { plan, movie } = await searchParams;
  return (
    <section className="wrap py-10 md:py-14">
      <Breadcrumbs items={[{ name: "Book", path: "/book" }]} />
      <h1 className="t-h2 mt-5 md:!text-5xl">Book a slot</h1>
      <p className="mt-3 text-ink-muted">
        Pick a space, choose a time (6 am - 11 pm) and pay online. Need a night
        booking or planning a party?{" "}
        <Link href="/contact" className="link text-ink">
          Contact us
        </Link>{" "}
        or{" "}
        <Link href="/party-venue-jaipur#enquire" className="link text-ink">
          send an enquiry
        </Link>
        .
      </p>
      <div className="mt-10">
        <BookingWidget initialPlan={plan} initialMovie={movie} />
      </div>
    </section>
  );
}
