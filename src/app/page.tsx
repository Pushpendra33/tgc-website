import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { VenueExplorer } from "@/components/three/VenueExplorer";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { PhotoMosaic } from "@/components/ui/PhotoMosaic";
import { Stickers } from "@/components/ui/Stickers";
import { faqs } from "@/content/faqs";
import { internshipTracks } from "@/content/internships";
import { gallery } from "@/lib/images";
import { spacesNav } from "@/lib/nav";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Techeve Gaming & Coworking (TGC Jaipur) - Work, Play & Create",
    description:
      "Techeve Gaming & Coworking (TGC) is Jaipur's first gaming + coworking space by Techeve. Affordable coworking from ₹199/hr, table tennis, chess & carrom, podcast studio, projector meeting room, movie nights, parties and internships.",
    path: "",
    keywords: [
      "Techeve",
      "Techeve Gaming and Coworking",
      "best affordable coworking space in Jaipur",
      "best gaming place in Jaipur",
      "best internship place in Jaipur",
      "coworking space Jaipur",
      "gaming zone Jaipur",
      "podcast studio Jaipur",
    ],
  }),
  title: {
    absolute: "Techeve Gaming & Coworking (TGC Jaipur) - Work, Play & Create",
  },
};

const day = [
  {
    time: "9:00",
    what: "Desks down",
    detail: "Fold-down desks come off the walls, Wi-Fi's already on.",
  },
  {
    time: "11:30",
    what: "Chai round",
    detail: "Kitchen sends out chai and coffee.",
  },
  {
    time: "1:30",
    what: "Lunch-break rally",
    detail: "The centre table is a TT table again.",
  },
  {
    time: "4:00",
    what: "Podcast take",
    detail: "Screen up, ring light on, slat wall as backdrop.",
  },
  {
    time: "6:00",
    what: "Workshop",
    detail: "Mat on the table, screen down, chairs in.",
  },
  {
    time: "7:30",
    what: "Movie night",
    detail: "Lights down for a booked group.",
  },
];

const stickers = [
  { emoji: "🎮", label: "Controller", x: "2.5%", y: "84%", r: -12 },
  { emoji: "☕", label: "Chai", x: "31%", y: "89%", r: 8 },
  { emoji: "💻", label: "Laptop", x: "92%", y: "3%", r: 10 },
  { emoji: "🏓", label: "Ping pong", x: "92%", y: "70%", r: -8 },
  { emoji: "🚀", label: "Rocket", x: "40%", y: "4%", r: 14 },
];

export default function Home() {
  return (
    <>
      {/* ── Hero: the room itself ─────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div
          className="led-glow pointer-events-none absolute inset-x-0 top-0 h-96"
          aria-hidden
        />
        <div className="wrap relative grid gap-10 pb-14 pt-10 md:pt-14 lg:grid-cols-[1fr_1.25fr] lg:items-center lg:gap-12">
          <div className="relative z-10">
            <p className="label mb-3 text-led">Techeve Gaming &amp; Coworking · TGC Jaipur</p>
            <h1 className="t-hero lg:!text-[clamp(3rem,4.6vw,4.6rem)]">
              Work, play and create under one roof.
            </h1>
            <p className="t-lead measure mt-6 text-ink-muted">
              Techeve Gaming &amp; Coworking (TGC) is Jaipur&apos;s first gaming
              + coworking space: one 400 sq ft room that changes shape through
              the day. Desks fold down from the walls, the table tennis table
              becomes a conference table, and the projector screen rolls down
              over the podcast wall. Desks from ₹199 an hour, chai from the
              kitchen.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/book" className="btn btn-led">
                Book a slot
              </Link>
              <Link href="#spaces" className="btn btn-ghost">
                See every space
              </Link>
            </div>
            <ul className="mt-8 grid gap-1.5 text-[0.95rem] text-ink-muted">
              <li>
                Open 6 am to 11 pm - night bookings also available as per
                requirement. Down the stairs, in the basement.
              </li>
              <li>
                A{" "}
                <a
                  href={site.links.techeve}
                  className="link text-ink"
                  target="_blank"
                  rel="noopener"
                >
                  Techeve
                </a>{" "}
                space - home of the Jaipur tech community.
              </li>
            </ul>
          </div>
          <VenueExplorer />
        </div>
        <Stickers items={stickers} className="hidden lg:block" />
      </section>

      {/* ── Directory board ───────────────────────────────────── */}
      <section id="spaces" className="tiles scroll-mt-20 py-20 md:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="t-h2">Everything in one room</h2>
            <p className="measure mt-4 text-ink-dark-muted">
              Kitchen and washroom on the west wall. The podcast set and
              projector screen on the wood-slat north wall. Fold-down desks
              under the AC on the east. Stairs down from the street on the
              south, and the table tennis table in the middle. Book any setup by
              the hour - the booking system won&apos;t let two setups clash.
            </p>
            <Link href="/pricing" className="btn btn-ghost mt-6">
              Compare all prices
            </Link>
          </div>
          <ul className="overflow-hidden rounded-[var(--radius-panel)] border border-grout bg-white">
            {spacesNav.map((s) => (
              <li key={s.href} className="border-b border-grout last:border-0">
                <Link
                  href={s.href}
                  className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-tile md:px-6 md:py-5"
                >
                  <span
                    className="sticker !size-11 !text-2xl !shadow-[0_0_0_2px_#fff,0_3px_8px_rgb(0_0_0/0.15)]"
                    aria-hidden
                  >
                    {s.emoji}
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-lg font-semibold">
                      {s.label}
                    </span>
                    <span className="block text-sm text-ink-dark-muted">
                      {s.hint}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-5 text-ink-dark-muted transition-transform group-hover:translate-x-1"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Real photos ───────────────────────────────────────── */}
      <section className="py-20 md:py-24">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="t-h2">The actual room</h2>
              <p className="measure mt-3 text-ink-muted">
                Wood-slat walls, warm LED coves, white tiles, and a blue TT
                table that hides under a black mat for meetings. No stock
                photos.
              </p>
            </div>
            <Link href="/gallery" className="btn btn-ghost">
              Open the gallery
            </Link>
          </div>
          <div className="mt-10">
            <PhotoMosaic photos={gallery.slice(0, 8)} />
          </div>
        </div>
      </section>

      {/* ── A day at TGC (a real sequence, so it gets times) ──── */}
      <section className="relative overflow-hidden border-y border-line bg-graphite-deep py-20 md:py-24">
        <div className="slats-soft absolute inset-0" aria-hidden />
        <div className="wrap relative">
          <h2 className="t-h2">A day at TGC</h2>
          <p className="measure mt-3 text-ink-muted">
            Same 400 sq ft, six different jobs. Here&apos;s a normal Thursday.
          </p>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-panel)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-6">
            {day.map((d) => (
              <li key={d.time} className="bg-graphite-deep p-5">
                <p className="font-display text-3xl font-bold text-led">
                  {d.time}
                </p>
                <p className="mt-3 font-display text-lg font-semibold">
                  {d.what}
                </p>
                <p className="mt-1 text-sm text-ink-muted">{d.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Techeve: internships, academy, events ─────────────── */}
      <section className="py-20 md:py-24">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div>
            <h2 className="t-h2">Learn, intern and get hired here</h2>
            <p className="measure mt-4 text-ink-muted">
              TGC is where Techeve runs its academy classes, internships and
              weekly workshops. Paid and unpaid internships, offline in Jaipur
              and online, across content, design and development.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/internships-jaipur" className="btn btn-primary">
                See internships
              </Link>
              <a
                href={site.links.academy}
                target="_blank"
                rel="noopener"
                className="btn btn-ghost"
              >
                Visit Techeve Academy
              </a>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {internshipTracks.map((t) => (
              <li key={t.pillar} className="panel p-5">
                <p className="text-2xl" aria-hidden>
                  {t.emoji}
                </p>
                <h3 className="t-h3 mt-2">{t.pillar}</h3>
                <p className="mt-1 text-sm text-ink-muted">{t.blurb}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Parties ───────────────────────────────────────────── */}
      <section className="tiles py-20 md:py-24">
        <div className="wrap grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-center">
          <div>
            <h2 className="t-h2">
              Birthdays, kitty parties and small get-togethers
            </h2>
            <p className="measure mt-4 text-ink-dark-muted">
              Book the floor for your group. Games, the projector for a
              slideshow or a movie, and food from our kitchen the way you like
              it. Tell us the date and headcount and we&apos;ll send a quote.
            </p>
            <Link href="/party-venue-jaipur" className="btn btn-primary mt-7">
              Plan a party
            </Link>
          </div>
          <div
            className="grid w-fit grid-cols-4 gap-4 justify-self-center md:justify-self-end"
            aria-hidden
          >
            {["🎂", "🎈", "🫖", "🍕", "🎲", "🎉", "🍿", "🎶"].map((e, i) => (
              <span
                key={e}
                className="sticker"
                style={{
                  transform: `rotate(${(i % 2 ? 1 : -1) * (6 + i)}deg)`,
                }}
              >
                {e}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────── */}
      <section className="py-20 md:py-24">
        <div className="wrap grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="t-h2">Questions people ask at the door</h2>
            <Link href="/faq" className="link mt-4 inline-block text-ink-muted">
              All questions
            </Link>
          </div>
          <FaqList
            items={faqs.filter((f) =>
              [
                "What is TGC?",
                "How much does coworking cost in Jaipur at TGC?",
                "Which games can I play at TGC?",
                "Does TGC offer internships in Jaipur?",
                "Do you host birthday and kitty parties?",
                "How do I book a slot?",
              ].includes(f.q),
            )}
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
