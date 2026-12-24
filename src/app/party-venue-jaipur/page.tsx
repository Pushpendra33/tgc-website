import type { Metadata } from "next";
import { EnquiryForm } from "@/components/booking/EnquiryForm";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { gallery, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { partyTypes } from "@/lib/services";

const path = "/party-venue-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Birthday & Kitty Party Venue in Jaipur - Games, Movies & Food",
  description:
    "Host birthday parties, kitty parties, get-togethers and small meetups at TGC Jaipur. Table tennis, carrom, board games, projector movies and food from our kitchen, all under one roof.",
  path,
  keywords: [
    "birthday party venue Jaipur",
    "kitty party venue Jaipur",
    "small party hall Jaipur",
    "get together place Jaipur",
    "party place for friends Jaipur",
    "meetup venue Jaipur",
    "affordable party venue Jaipur",
  ],
});

export default function Page() {
  return (
    <ServiceLayout
      path={path}
      crumb="Parties & get-togethers"
      title="Birthdays, kitty parties and get-togethers, sorted"
      lead="Games, a big screen and a kitchen in one room. Tell us the date, the headcount and the food you want, and we’ll set the floor up for you."
      image={img.eventGroup}
      imageAlt="A group celebrating together at TGC Jaipur"
      schemaDescription="Party venue in Jaipur for birthdays, kitty parties and small get-togethers with games, projector and food."
      introTitle="Everything for a small party, under one roof"
      intro={
        <>
          <p>
            TGC works best for groups of 10 to 30. Your guests get the table
            tennis table, carrom, chess, UNO and board games, plus the projector
            for a slideshow, a cricket match or a movie. Food comes from our own
            kitchen to your preference.
          </p>
          <p>
            Every party is quoted to your plan - date, timing, headcount and
            menu - so send an enquiry and we’ll call you back with a price
            within one working day.
          </p>
        </>
      }
      highlights={partyTypes.map((p) => ({
        emoji: p.emoji,
        title: p.name,
        text:
          p.id === "birthday"
            ? "Cake table, games and a slideshow on the big screen."
            : p.id === "kitty"
              ? "Comfortable seating, chai service and housie on the projector."
              : p.id === "get-together"
                ? "Friends, games and food - no house to clean after."
                : p.id === "meetup"
                  ? "Community meetups with the projector and Wi-Fi."
                  : "Talks and workshops with seating for 20.",
      }))}
      photos={[
        img.gamingTtFriendsLounge,
        img.movieNightLounge,
        img.gamingTableBoardgamesWide,
        img.eventsGameNightHost,
        img.eventGroup,
      ]
        .map((src) => gallery.find((g) => g.src === src)!)
        .filter(Boolean)}
      faqTopic="Parties"
      cta={{
        title: "Pick a date for the party",
        body: "Send the details and we’ll call you with a quote.",
        primary: { href: "#enquire", label: "Send an enquiry" },
        secondary: {
          href: "/movie-screening-jaipur",
          label: "Just a movie night?",
        },
      }}
    >
      <section id="enquire" className="scroll-mt-20 pb-16 md:pb-20">
        <div className="wrap grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="t-h2">Tell us about your party</h2>
            <p className="measure mt-4 text-ink-muted">
              We reply within one working day with availability and a quote,
              including food.
            </p>
          </div>
          <EnquiryForm
            kinds={partyTypes.map((p) => ({ id: p.id, label: p.name }))}
            messageLabel="Food preferences, timing, decor or anything else"
            extraField={{
              name: "food",
              label: "Food",
              options: [
                "Veg",
                "Jain",
                "Veg + non-veg",
                "We’ll bring our own",
                "Not sure yet",
              ],
            }}
          />
        </div>
      </section>
    </ServiceLayout>
  );
}
