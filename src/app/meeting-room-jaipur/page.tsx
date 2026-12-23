import type { Metadata } from "next";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { gallery, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

const path = "/meeting-room-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Meeting & Conference Room in Jaipur with Projector - 15 to 20 People",
  description:
    "Book a projector meeting space in Jaipur for 15–20 people: a conference table, drop-down screen, Wi-Fi and AC. ₹1,000/hr or ₹4,000 for a 6-hour block.",
  path,
  keywords: [
    "meeting room in Jaipur",
    "conference room on rent Jaipur",
    "meeting room with projector Jaipur",
    "training room Jaipur",
    "workshop venue Jaipur",
    "hourly meeting room Jaipur",
  ],
});

export default function Page() {
  return (
    <ServiceLayout
      path={path}
      crumb="Meeting room"
      title="A conference table that’s also our table tennis table"
      lead="We cover the TT table with a black mat, pull chairs in all round and roll the projector screen down on the north wall. Seats 15–20, with Wi-Fi that holds up for video calls."
      image={img.meetingProjector}
      imageAlt="Team at the TGC conference table watching a projector presentation in Jaipur"
      serviceId="meeting"
      schemaDescription="Projector meeting and conference room in Jaipur for 15–20 people, bookable by the hour or as a 6-hour block."
      introTitle="Hourly, or the whole working day"
      intro={
        <>
          <p>
            TGC is one convertible room. For meetings, the table tennis table in
            the middle takes a conference mat, the chairs come in, and the
            ceiling projector throws onto the drop-down screen on the north
            wall. It seats 15 to 20. Book it at ₹1,000 an hour for a quick review
            or interview round.
          </p>
          <p>
            For trainings, hackathon kick-offs and offsites, the 6-hour block is
            ₹4,000 for 10–20 people. Add chai from the kitchen and use the
            gaming zone during breaks - your team will want to come back.
          </p>
        </>
      }
      highlights={[
        {
          emoji: "📽️",
          title: "Projector + screen",
          text: "Ceiling projector, screen rolls down on cue.",
        },
        {
          emoji: "👥",
          title: "15–20 seats",
          text: "Around the TT table under its conference mat.",
        },
        {
          emoji: "📶",
          title: "Wi-Fi & AC",
          text: "Reliable for hybrid calls.",
        },
        {
          emoji: "☕",
          title: "Kitchen on site",
          text: "Chai, coffee and snacks for breaks.",
        },
      ]}
      photos={gallery
        .filter((p) => p.tag === "Meeting room" || p.tag === "Events")
        .slice(0, 5)}
      faqTopic="Meeting & movies"
      cta={{
        title: "Lock in the room",
        body: "Pick a date and time. Confirmation and directions land in your inbox and WhatsApp.",
        primary: {
          href: "/book?plan=meeting-hourly",
          label: "Book the meeting room",
        },
        secondary: {
          href: "/book?plan=meeting-6h",
          label: "Book a 6-hour block",
        },
      }}
    />
  );
}
