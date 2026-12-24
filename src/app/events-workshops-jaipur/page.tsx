import type { Metadata } from "next";
import { EnquiryForm } from "@/components/booking/EnquiryForm";
import { VideoGallery } from "@/components/sections/VideoGallery";
import { CtaBand } from "@/components/ui/CtaBand";
import { PageHero } from "@/components/ui/PageHero";
import { PhotoMosaic } from "@/components/ui/PhotoMosaic";
import { eventFormats } from "@/content/events";
import { gallery, img, videos } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

const path = "/events-workshops-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Tech Events, Hackathons & Workshops in Jaipur",
  description:
    "Weekly workshops, monthly hackathons, founder meetups and TT tournaments at TGC - the home of Techeve, Jaipur’s tech community for students, developers and founders.",
  path,
  keywords: [
    "tech events in Jaipur",
    "hackathon in Jaipur",
    "workshops in Jaipur",
    "best community in Jaipur",
    "developer community Jaipur",
    "startup events Jaipur",
    "weekend events Jaipur",
    "event venue Jaipur",
  ],
});

export default function Page() {
  return (
    <>
      <PageHero
        title="Something is always on at TGC"
        lead="Techeve runs workshops every week and a bigger event every month - hackathons, founder meetups, tournaments and talks. Most are free for the community."
        crumbs={[{ name: "Events & workshops", path }]}
        image={img.eventSession}
        imageAlt="Hackathon session with laptops around the table at TGC Jaipur"
      >
        <a
          href={site.links.events}
          target="_blank"
          rel="noopener"
          className="btn btn-led"
        >
          See upcoming events
        </a>
        <a href="#host" className="btn btn-ghost">
          Host your event here
        </a>
      </PageHero>

      <section className="tiles py-16 md:py-20">
        <div className="wrap">
          <h2 className="t-h2">What happens here</h2>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {eventFormats.map((e) => (
              <li key={e.name} className="panel p-6">
                <div className="flex items-center justify-between">
                  <span className="text-3xl" aria-hidden>
                    {e.emoji}
                  </span>
                  <span className="chip">{e.when}</span>
                </div>
                <h3 className="t-h3 mt-4">{e.name}</h3>
                <p className="mt-2 text-ink-dark-muted">{e.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="wrap">
          <h2 className="t-h2">Recent nights &amp; sports trials at TGC</h2>
          <p className="measure mt-3 text-ink-muted">
            From weekend hackathons and community talks to the IOCL table tennis
            sports trials hosted at our venue.
          </p>
          <div className="mt-8">
            <PhotoMosaic
              photos={[
                img.academyGitWorkshop,
                img.eventsGameNightHost,
                img.eventGroup,
                img.ioclCrowd,
                img.eventTalk,
              ]
                .map((src) => gallery.find((g) => g.src === src)!)
                .filter(Boolean)}
            />
          </div>
          <div className="mt-8">
            <VideoGallery videos={videos.filter((v) => v.tag === "Events")} />
          </div>
        </div>
      </section>

      <section
        id="host"
        className="scroll-mt-20 border-t border-line py-16 md:py-20"
      >
        <div className="wrap grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="t-h2">Host your workshop or meetup</h2>
            <p className="measure mt-4 text-ink-muted">
              Communities, colleges and companies use TGC for sessions of up to
              20 people. We can help with promotion to the Techeve community,
              on-ground support and social media coverage.
            </p>
          </div>
          <EnquiryForm
            kinds={[
              { id: "workshop", label: "Workshop or talk" },
              { id: "hackathon", label: "Hackathon or build night" },
              { id: "meetup", label: "Community meetup" },
              { id: "college", label: "College or corporate session" },
            ]}
            messageLabel="Topic, audience and what you need from us"
          />
        </div>
      </section>

      <CtaBand
        title="Join the next one"
        body="Follow Techeve for dates, or drop in for a workshop this week."
        primary={{
          href: site.links.events,
          label: "Upcoming events on techeve.in",
        }}
        secondary={{ href: "/book", label: "Book a desk for the day" }}
      />
    </>
  );
}
