import type { Metadata } from "next";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { VideoGallery } from "@/components/sections/VideoGallery";
import { GameObjects3D, Rally3D } from "@/components/three/Lazy3D";
import { gallery, videos } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

const path = "/gaming-zone-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Gaming Zone in Jaipur - Table Tennis, Chess, Carrom & Board Games",
  description:
    "Play table tennis, chess, carrom, UNO and board games at TGC, the best offline gaming place in Jaipur. ₹100 per person per hour or ₹2,000/month.",
  path,
  keywords: [
    "best gaming place in Jaipur",
    "gaming zone in Jaipur",
    "table tennis in Jaipur",
    "table tennis near me Jaipur",
    "board game cafe Jaipur",
    "carrom and chess Jaipur",
    "indoor games Jaipur",
    "things to do in Jaipur with friends",
    "hangout places in Jaipur",
  ],
});

export default function Page() {
  return (
    <ServiceLayout
      path={path}
      crumb="Gaming zone"
      title="Offline games, real rallies"
      lead="A table tennis table in the middle of the room, plus carrom, chess, UNO and a shelf of board games. No screens, no queue for the console - just friends, coworkers and a bit of trash talk."
      aside={
        <div className="relative h-[380px] overflow-hidden rounded-[var(--radius-panel)] border border-line bg-graphite-deep sm:h-[440px]">
          <GameObjects3D />
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-graphite/75 px-2.5 py-1 text-sm text-ink-muted">
            Tap a piece to spin it
          </p>
        </div>
      }
      serviceId="gaming"
      schemaDescription="Indoor gaming zone in Jaipur with table tennis, chess, carrom, UNO and board games, by the hour or monthly."
      introTitle="Jaipur’s friendliest indoor game room"
      intro={
        <>
          <p>
            The gaming zone at TGC is where Jaipur’s coworkers take their breaks
            and where friends meet after college. Book an hour for ₹100 per
            person and play whatever’s free: table tennis in the centre of the
            room, a carrom board, chess on the green tournament board, or UNO
            and card games.
          </p>
          <p>
            Regulars take the monthly player pass: ₹2,000 gets you an hour a
            day, six days a week. It’s the cheapest table tennis practice in the
            city, and you’ll always find someone to play.
          </p>
          <p>
            The TT table doubles as our conference table, so it’s covered during
            booked meetings and studio recordings. The slot list only shows
            hours when the table is free to play.
          </p>
          <p>
            We also run TT and carrom tournaments every few weeks - follow
            @tgc.in on Instagram for the next bracket.
          </p>
        </>
      }
      highlights={[
        {
          emoji: "🏓",
          title: "Table tennis",
          text: "Championship table, paddles and balls provided.",
        },
        {
          emoji: "♟️",
          title: "Chess",
          text: "Tournament board and weighted pieces.",
        },
        {
          emoji: "🎯",
          title: "Carrom",
          text: "Proper board, striker and powder.",
        },
        {
          emoji: "🃏",
          title: "UNO & cards",
          text: "Plus a shelf of board games.",
        },
      ]}
      photos={gallery.filter((p) => p.tag === "Gaming").slice(0, 5)}
      faqTopic="Gaming"
      cta={{
        title: "Bring a friend, settle a score",
        body: "₹100 per person per hour. Book a slot and the table’s yours.",
        primary: {
          href: "/book?plan=gaming-hourly",
          label: "Book a game slot",
        },
        secondary: {
          href: "/party-venue-jaipur",
          label: "Plan a group outing",
        },
      }}
    >
      <section className="pb-16 md:pb-20">
        <div className="wrap">
          <h2 className="t-h2">Table tennis rallies at TGC</h2>
          <p className="measure mt-3 text-ink-muted">
            Real rallies on the championship table from recent matches and the
            IOCL table tennis trials.
          </p>
          <div className="mt-8">
            <VideoGallery videos={videos.filter((v) => v.tag === "Gaming")} />
          </div>
        </div>
      </section>

      <section className="pb-16 md:pb-20">
        <div className="wrap grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <h2 className="t-h2">Warm up before you come</h2>
            <p className="measure mt-4 text-ink-muted">
              A quick rally against the TGC bot. Move left and right to return
              the ball. It gets faster every shot - the real table is more
              forgiving.
            </p>
          </div>
          <div className="relative h-[420px] overflow-hidden rounded-[var(--radius-panel)] border border-line">
            <Rally3D />
          </div>
        </div>
      </section>
    </ServiceLayout>
  );
}
