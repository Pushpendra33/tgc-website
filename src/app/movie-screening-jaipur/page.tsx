import type { Metadata } from "next";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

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

export default function Page() {
  return (
    <ServiceLayout
      path={path}
      crumb="Movie screenings"
      title="Your movie, our big screen"
      lead="Pick anything on your streaming platform. We dim the lights, roll the screen down on the north wall and turn the chairs to face it. AC, snacks from the kitchen and table tennis for the interval."
      image={img.screenDown}
      imageAlt="Projector screen rolled down on the TGC north wall in Jaipur"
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
      faqTopic="Meeting & movies"
      cta={{
        title: "Round up the group",
        body: "10 or more and it’s ₹100 each.",
        primary: { href: "/book?plan=movie-show", label: "Book a screening" },
        secondary: { href: "/party-venue-jaipur", label: "Make it a party" },
      }}
    />
  );
}
