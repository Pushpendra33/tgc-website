import type { Metadata } from "next";
import Link from "next/link";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { getUpcomingMoviesWithAvailability } from "@/lib/booking";
import { gallery, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { inr } from "@/lib/services";
import { formatRange } from "@/lib/time";

export const dynamic = "force-dynamic";

const path = "/movie-screening-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Private Movie Screening in Jaipur from ₹100 per Person",
  description:
    "Watch any movie from your streaming platform on the big projector at TGC Jaipur. ₹100/person for groups of 10+, ₹200/person for smaller groups. Snacks from our kitchen.",
  path,
  keywords: [
    "private movie screening Jaipur",
    "private theatre Jaipur",
    "movie night venue Jaipur",
    "watch movie with friends Jaipur",
    "projector movie room Jaipur",
    "birthday movie screening Jaipur",
  ],
});

export default async function Page() {
  const movies = await getUpcomingMoviesWithAvailability().catch(() => []);

  return (
    <ServiceLayout
      path={path}
      crumb="Movie screenings"
      title="Your movie, our big screen"
      lead="Pick anything on your streaming platform. We dim the lights, roll the screen down on the north wall and turn the chairs to face it. AC, snacks from the kitchen and table tennis for the interval."
      image={img.movieNightLounge}
      imageAlt="Friends relaxing on floor mattresses for a movie night at TGC Jaipur"
      serviceId="movie"
      schemaDescription="Private movie screenings on a projector screen for groups in Jaipur, priced per person."
      introTitle="Cheaper than a multiplex, and the room is yours"
      intro={
        <>
          <p>
            Groups of 10 or more pay ₹100 a head. Smaller groups pay ₹200 a head.
            Either way the whole room is booked only for you for up to three
            hours, so you can pause, talk and replay the best scene.
          </p>
          <p>
            Pair it with a birthday or a get-together and we’ll arrange food
            from the kitchen. Everything - games, the movie and food - is under
            one roof.
          </p>
        </>
      }
      highlights={[
        {
          emoji: "🎬",
          title: "Any platform",
          text: "Bring your login, we bring the screen.",
        },
        {
          emoji: "🔊",
          title: "Projector + sound",
          text: "Big picture, room-filling audio.",
        },
        {
          emoji: "🍿",
          title: "Kitchen snacks",
          text: "Ask us to arrange food.",
        },
        {
          emoji: "🏓",
          title: "Games for the interval",
          text: "Table tennis and carrom are right there.",
        },
      ]}
      photos={[img.movieNightLounge, img.movieNightScreen, img.screenDown, img.gamingTtFriendsLounge, img.gamingTableBoardgamesWide].map((src) => gallery.find((g) => g.src === src)!).filter(Boolean)}
      faqTopic="Meeting & movies"
      cta={{
        title: "Round up the group",
        body: "10 or more and it’s ₹100 each.",
        primary: { href: "/book?plan=movie-show", label: "Book a screening" },
        secondary: { href: "/party-venue-jaipur", label: "Make it a party" },
      }}
    >
      <section
        id="upcoming-movies"
        className="scroll-mt-20 border-t border-line py-16 md:py-20"
      >
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="t-h2">Now showing & upcoming movies</h2>
              <p className="mt-2 text-ink-muted">
                Daily Marvel & special screenings at TGC. Book per seat and
                get a reminder before showtime.
              </p>
            </div>
            <Link href="/book?plan=movie-ticket" className="btn btn-ghost">
              Book movie seats
            </Link>
          </div>

          {movies.length > 0 ? (
            <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {movies.map((m) => {
                const dateText = new Date(
                  `${m.date}T00:00:00`,
                ).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                });
                return (
                  <li key={m.id} className="panel flex flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        {m.series ? (
                          <span className="inline-block rounded-full border border-line px-2.5 py-0.5 text-xs uppercase tracking-wider text-led">
                            {m.series}
                          </span>
                        ) : (
                          <span />
                        )}
                        <span className="font-display text-lg font-semibold text-led">
                          {inr(m.price)}/seat
                        </span>
                      </div>
                      <h3 className="t-h3 mt-3">{m.title}</h3>
                      {m.description && (
                        <p className="mt-2 text-sm text-ink-muted">
                          {m.description}
                        </p>
                      )}
                      <p className="mt-4 text-sm font-medium">
                        {dateText} · {formatRange(m.startHour, m.hours)}
                      </p>
                      <p className="mt-1 text-xs text-ink-muted">
                        {m.seatsLeft > 0
                          ? `${m.seatsLeft} of ${m.seats} seats available`
                          : "Sold out"}
                      </p>
                    </div>
                    <div className="mt-5">
                      {m.bookable ? (
                        <Link
                          href={`/book?plan=movie-ticket&movie=${m.id}`}
                          className="btn btn-led w-full text-center"
                        >
                          Book seats
                        </Link>
                      ) : (
                        <span className="btn btn-ghost w-full cursor-not-allowed text-center opacity-50">
                          {m.seatsLeft <= 0 ? "Sold out" : "Booking closed"}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-6 rounded-xl border border-line p-6 text-sm text-ink-muted">
              No scheduled screenings are listed right now. Want to screen a
              movie with your group?{" "}
              <Link href="/book?plan=movie-show" className="link text-ink">
                Book a private screening
              </Link>{" "}
              anytime.
            </p>
          )}
        </div>
      </section>
    </ServiceLayout>
  );
}
