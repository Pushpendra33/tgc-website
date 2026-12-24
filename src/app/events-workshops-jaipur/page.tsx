import type { Metadata } from "next";
import Link from "next/link";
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
          <div className="panel border-led/40 p-6 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="chip border-led/50 text-xs text-led">
                  21 December · Past event highlight
                </span>
                <h2 className="t-h2 mt-3">
                  The Net-Sec-Cloud Trinity — AWS Workshop
                </h2>
                <p className="measure mt-3 text-ink-muted">
                  Hosted with AWS SBG &amp; Algobic at TGC Jaipur — hands-on
                  Linux CLI, SSH keys, networking, cloud fundamentals (EC2, S3,
                  IAM, VPC), cybersecurity awareness and swag giveaways.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  "20 Attendees",
                  "50+ Registrations",
                  "2 Mentors",
                  "2 Speakers",
                ].map((stat) => (
                  <span key={stat} className="chip border-led/40 text-xs">
                    {stat}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <PhotoMosaic
                photos={[
                  img.awsWorkshopIntro,
                  img.awsWorkshopFullRoom,
                  img.awsWorkshopTerminal,
                  img.awsWorkshopPrizesTwo,
                  img.awsWorkshopHosts,
                ]
                  .map((src) => gallery.find((g) => g.src === src)!)
                  .filter(Boolean)}
              />
            </div>

            <div className="mt-6">
              <VideoGallery
                videos={videos.filter((v) =>
                  v.src.startsWith("/videos/aws-workshop-"),
                )}
              />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://www.meetup.com/aws-sbg-at-government-engineering-college-jaipur/events/317872854/"
                target="_blank"
                rel="noopener"
                className="btn btn-ghost"
              >
                View event on Meetup
              </a>
              <a
                href={site.links.events}
                target="_blank"
                rel="noopener"
                className="btn btn-led"
              >
                More events &amp; updates on techeve.in/events
              </a>
              <Link href="/internships-jaipur" className="btn btn-ghost">
                Join the internship at Techeve
              </Link>
            </div>
          </div>

          <h2 className="t-h2 mt-16">Recent nights &amp; sports trials at TGC</h2>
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
            <VideoGallery
              videos={videos.filter(
                (v) =>
                  v.tag === "Events" &&
                  !v.src.startsWith("/videos/aws-workshop-"),
              )}
            />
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
        body="Follow techeve.in/events for upcoming workshops, or apply to join the internship at Techeve."
        primary={{
          href: site.links.events,
          label: "More events on techeve.in/events",
        }}
        secondary={{
          href: "/internships-jaipur",
          label: "Join the internship at Techeve",
        }}
      />
    </>
  );
}
