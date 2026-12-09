import type { Metadata } from "next";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { gallery, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

const path = "/coworking-space-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Affordable Coworking Space in Jaipur from ₹199/hr",
  description:
    "Hourly and monthly coworking in Jaipur at TGC: AC desks, free high-speed Wi-Fi, chai & coffee, projector for meetings and a gaming zone for breaks. ₹199/hr, ₹3,999/month.",
  path,
  keywords: [
    "best affordable coworking space in Jaipur",
    "coworking space in Jaipur",
    "hourly coworking Jaipur",
    "shared office space Jaipur",
    "day pass coworking Jaipur",
    "coworking for students Jaipur",
    "cheap coworking space Jaipur",
    "work from cafe Jaipur alternative",
  ],
});

export default function Page() {
  return (
    <ServiceLayout
      path={path}
      crumb="Coworking"
      title="Coworking in Jaipur that doesn’t feel like an office"
      lead="Fold-down desks along the walls under warm LED light, fast Wi-Fi, AC and chai whenever you need it. When your brain needs a reset, the table tennis table is right in the middle of the room."
      image={img.longTable}
      imageAlt="Coworkers around the TGC centre table - the table tennis table under its mat - in Jaipur"
      serviceId="coworking"
      schemaDescription="Hourly and monthly coworking desks in Jaipur with Wi-Fi, AC, chai/coffee, projector and gaming area access."
      introTitle="Built for freelancers, students and small teams"
      intro={
        <>
          <p>
            TGC is the most affordable way to get a proper desk in Jaipur. Drop
            in for an hour at ₹199, or settle in with a monthly plan from
            ₹3,999. Every pass includes the things a café can’t promise: a
            reliable connection, a quiet-enough table, plug points at every seat
            and no pressure to keep ordering.
          </p>
          <p>
            Desks fold down from the walls - three under the AC on the east wall
            and one by the kitchen on the west. On quiet days the centre table
            takes its mat and becomes one long shared desk.
          </p>
          <p>
            Monthly members get a 5-day working week with up to 7–8 hours a day
            (venue open 6 am – 11 pm; night bookings also available as per
            requirement). Need a weekend? Existing coworkers can book a Saturday
            or Sunday for ₹499 when slots are free.
          </p>
          <p>
            Because TGC is run by Techeve, the people around you are developers,
            designers, founders and students from Jaipur’s tech community.
            Workshops happen on the same projector you use for client calls.
          </p>
        </>
      }
      highlights={[
        {
          emoji: "📶",
          title: "Free high-speed Wi-Fi",
          text: "Stable enough for calls, deploys and uploads.",
        },
        {
          emoji: "❄️",
          title: "Air-conditioned",
          text: "Cool through Jaipur summers.",
        },
        {
          emoji: "☕",
          title: "Chai or coffee",
          text: "As needed on hourly passes, twice a day on the chai plan.",
        },
        {
          emoji: "📽️",
          title: "Projector for meetings",
          text: "Present to clients or your team.",
        },
        {
          emoji: "💧",
          title: "Hot & cold water",
          text: "Dispenser plus water bottles on the table.",
        },
        {
          emoji: "🏓",
          title: "Gaming area access",
          text: "Table tennis, carrom and chess on your breaks.",
        },
      ]}
      photos={gallery.filter((p) => p.tag === "Coworking").slice(0, 5)}
      faqTopic="Coworking"
      cta={{
        title: "Try a desk for an hour",
        body: "₹199 gets you a seat, Wi-Fi and chai. If you like it, switch to monthly.",
        primary: {
          href: "/book?plan=cowork-hourly",
          label: "Book an hourly desk",
        },
        secondary: {
          href: "/book?plan=cowork-monthly",
          label: "Start a monthly plan",
        },
      }}
    />
  );
}
