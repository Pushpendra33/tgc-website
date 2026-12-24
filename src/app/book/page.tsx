import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getUpcomingMoviesWithAvailability } from "@/lib/booking";
import { pageMetadata } from "@/lib/seo";
import { inr } from "@/lib/services";
import { avengerzLink } from "@/lib/site";
import { formatRange } from "@/lib/time";

export const dynamic = "force-dynamic";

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
  const upcoming = await getUpcomingMoviesWithAvailability().catch(() => []);
  const ironMan = upcoming.find(
    (m) => m.date === "2026-12-26" || /iron\s*man/i.test(m.title),
  );
  const sundayMovie = upcoming.find((m) => m.date === "2026-12-27");
  const joinHref = avengerzLink();
  const joinExternal = joinHref.startsWith("http");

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

      {/* Road to Doomsday weekend event spotlight */}
      <div
        id="road-to-doomsday"
        className="mt-8 grid gap-5 scroll-mt-24 lg:grid-cols-[1.45fr_1fr]"
      >
        <article className="panel overflow-hidden border-emerald-500/35">
          <div className="grid sm:grid-cols-[0.85fr_1.15fr]">
            <div className="relative min-h-52 bg-black">
              <Image
                src="/images/road-to-doomsday.jpg"
                alt="Road to Doomsday: Iron Man poster at TGC Jaipur"
                fill
                sizes="(max-width: 768px) 100vw, 340px"
                className="object-cover"
              />
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                  Marvel movie recap watch
                </span>
                {ironMan && (
                  <span className="text-xs font-semibold text-led">
                    {inr(ironMan.price)}/seat ·{" "}
                    {ironMan.seatsLeft > 0
                      ? `${ironMan.seatsLeft} seats left`
                      : "Sold out"}
                  </span>
                )}
              </div>
              <h2 className="t-h3 mt-2 text-2xl">Road to Doomsday: Iron Man</h2>
              <p className="mt-1 text-xs font-medium text-led">
                Saturday, 26 December 2026
                {ironMan
                  ? ` · ${formatRange(ironMan.startHour, ironMan.hours)}`
                  : ""}
              </p>
              <p className="mt-3 text-sm text-ink-muted">
                Where it all began. Catch Iron Man on the big screen with fellow
                Marvel fans, then stay back for Doomsday theories. Part of our
                weekend Road to Doomsday series for Marvel fans in Jaipur.
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-ink">
                What&apos;s included
              </p>
              <ul className="mt-2 grid gap-1.5 text-xs text-ink-muted">
                {[
                  "Big-screen projector, sound and AC",
                  "Snacks from the TGC kitchen (on request)",
                  "Theory talk with other Marvel fans after the movie",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 size-3.5 shrink-0 text-emerald-300"
                      aria-hidden
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-ink-muted">
                Seats are limited. Pay online to confirm. Your slot is held for
                15 minutes while you pay.
              </p>
              <div className="mt-4">
                <Link
                  href={
                    ironMan
                      ? `/book?plan=movie-ticket&movie=${ironMan.id}#checkout`
                      : "/book?plan=movie-ticket#checkout"
                  }
                  className="btn btn-led"
                >
                  Book &amp; pay now
                </Link>
              </div>
            </div>
          </div>
        </article>

        <article className="panel flex flex-col justify-between border-line p-5 sm:p-6">
          <div>
            <span className="inline-block rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
              Weekend recap series
            </span>
            <h2 className="t-h3 mt-2 text-2xl">
              {sundayMovie
                ? sundayMovie.title
                : "Road to Doomsday: Sunday Reveal"}
            </h2>
            <p className="mt-1 text-xs font-medium text-led">
              Sunday, 27 December 2026
              {sundayMovie
                ? ` · ${formatRange(sundayMovie.startHour, sundayMovie.hours)} · ${inr(sundayMovie.price)}/seat`
                : ""}
            </p>
            <p className="mt-3 text-sm text-ink-muted">
              {sundayMovie
                ? sundayMovie.description ||
                  `${sundayMovie.seatsLeft} of ${sundayMovie.seats} seats available.`
                : "The next movie in the series drops soon. Join the AvengerZ group to hear first."}
            </p>
          </div>
          <div className="mt-5">
            {sundayMovie ? (
              <Link
                href={`/book?plan=movie-ticket&movie=${sundayMovie.id}#checkout`}
                className="btn btn-led w-full text-center"
              >
                Book &amp; pay now
              </Link>
            ) : joinExternal ? (
              <a
                href={joinHref}
                target="_blank"
                rel="noopener"
                className="btn btn-ghost w-full text-center"
              >
                Notify me / Join AvengerZ
              </a>
            ) : (
              <Link href={joinHref} className="btn btn-ghost w-full text-center">
                Notify me / Join AvengerZ
              </Link>
            )}
          </div>
        </article>
      </div>

      <div id="checkout" className="mt-10 scroll-mt-24">
        <BookingWidget initialPlan={plan} initialMovie={movie} />
      </div>
    </section>
  );
}
