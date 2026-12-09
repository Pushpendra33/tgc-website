import type { Metadata } from "next";
import { EnquiryForm } from "@/components/booking/EnquiryForm";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { gallery, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

const path = "/startup-incubation-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Startup Incubation in Jaipur - Space & Mentorship for ₹499",
  description:
    "Startups collaborating with Techeve get space and mentorship at TGC Jaipur to build and showcase their product. Team space booking from ₹499.",
  path,
  keywords: [
    "startup incubation Jaipur",
    "startup incubator Jaipur",
    "startup mentorship Jaipur",
    "space for startups Jaipur",
    "founder community Jaipur",
    "product demo venue Jaipur",
  ],
});

export default function Page() {
  return (
    <ServiceLayout
      path={path}
      crumb="Startup incubation"
      title="Room to build, people to ask, a stage to demo"
      lead="Startups that collaborate with Techeve get space at TGC, mentorship from our network and a room full of Jaipur’s builders to show their product to."
      image={img.eventTalk}
      imageAlt="Founder presenting to the community at TGC Jaipur"
      serviceId="startup"
      schemaDescription="Startup incubation support in Jaipur: workspace, mentorship and showcase opportunities for Techeve-partnered startups."
      introTitle="How incubation at TGC works"
      intro={
        <>
          <p>
            We keep it simple. Book team space for ₹499 when you need to work
            together, run user interviews or demo to the community. Mentors from
            the Techeve network - developers, designers and founders - sit in on
            reviews and help you get to the next milestone.
          </p>
          <p>
            Longer residencies, showcase nights and partner perks are agreed
            one-on-one. Tell us what you’re building and we’ll set up a call.
          </p>
        </>
      }
      highlights={[
        {
          emoji: "🧭",
          title: "Mentorship",
          text: "Product, tech and go-to-market feedback.",
        },
        {
          emoji: "🎤",
          title: "Showcase",
          text: "Demo to Techeve’s student and dev community.",
        },
        {
          emoji: "🧑‍💻",
          title: "Talent",
          text: "Meet interns from our dev, design and content tracks.",
        },
        {
          emoji: "🏠",
          title: "Space",
          text: "Desks, conference table, projector and podcast set in one room.",
        },
      ]}
      photos={gallery.filter((p) => p.tag === "Events").slice(0, 5)}
      cta={{
        title: "Building something in Jaipur?",
        body: "Tell us about it. We’ll find a way to help.",
        primary: { href: "#apply", label: "Apply for incubation" },
        secondary: {
          href: "/book?plan=startup-space",
          label: "Book team space",
        },
      }}
    >
      <section id="apply" className="scroll-mt-20 pb-16 md:pb-20">
        <div className="wrap grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="t-h2">Apply for incubation</h2>
            <p className="measure mt-4 text-ink-muted">
              A few lines is enough. We read every application and reply within
              a week.
            </p>
          </div>
          <EnquiryForm
            kinds={[{ id: "startup", label: "Startup incubation" }]}
            showDate={false}
            messageLabel="What are you building, and what help do you need?"
            submitLabel="Send application"
            extraField={{
              name: "stage",
              label: "Stage",
              options: ["Idea", "Prototype", "Launched", "Revenue"],
            }}
          />
        </div>
      </section>
    </ServiceLayout>
  );
}
