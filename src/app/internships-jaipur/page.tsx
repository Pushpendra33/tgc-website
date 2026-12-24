import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/booking/EnquiryForm";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { PageHero } from "@/components/ui/PageHero";
import { PhotoMosaic } from "@/components/ui/PhotoMosaic";
import { faqs } from "@/content/faqs";
import { internshipTracks } from "@/content/internships";
import { gallery, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

const path = "/internships-jaipur";

export const metadata: Metadata = pageMetadata({
  title:
    "Internships in Jaipur - MERN, Data Science, Blockchain, Design & Content",
  description:
    "Paid and unpaid internships in Jaipur and online with Techeve at TGC. Development (MERN, blockchain), data science & AI/ML, design and content. 45-day and 4-month tracks.",
  path,
  keywords: [
    "best internship place in Jaipur",
    "internship in Jaipur",
    "paid internship Jaipur",
    "MERN stack internship Jaipur",
    "data science internship Jaipur",
    "blockchain internship Jaipur",
    "web development internship Jaipur",
    "graphic design internship Jaipur",
    "content writing internship Jaipur",
    "internship for students Jaipur",
    "jobs in Jaipur for freshers",
  ],
});

export default function Page() {
  return (
    <>
      <PageHero
        title="Internships and jobs in Jaipur, at the Techeve table"
        lead="Paid and unpaid internships, offline at TGC in Jaipur or online, across content, design and development. You work on real Techeve projects, events and clients - not dummy tasks."
        crumbs={[{ name: "Internships", path }]}
        image={img.collab}
        imageAlt="Mentor pairing with an intern on a laptop at Techeve in Jaipur"
      >
        <a
          href={site.links.academyPrograms}
          target="_blank"
          rel="noopener"
          className="btn btn-led"
        >
          Explore Techeve Academy
        </a>
        <Link href="#apply" className="btn btn-ghost">
          Apply here
        </Link>
      </PageHero>

      <section className="tiles py-16 md:py-20">
        <div className="wrap">
          <h2 className="t-h2">
            Three pillars: content, design and development
          </h2>
          <p className="measure mt-4 text-ink-dark-muted">
            Techeve’s work runs on these three, so our internships and jobs do
            too. Data science and AI/ML sit alongside development. Tracks run as
            45 days or 4 months.
          </p>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {internshipTracks.map((t) => (
              <li key={t.pillar} className="panel p-6">
                <span className="text-3xl" aria-hidden>
                  {t.emoji}
                </span>
                <h3 className="t-h3 mt-3">{t.pillar}</h3>
                <p className="mt-2 text-sm text-ink-dark-muted">{t.blurb}</p>
                <ul className="mt-4 grid gap-1.5 text-[0.95rem]">
                  {t.roles.map((r) => (
                    <li key={r} className="flex gap-2">
                      <span className="text-teak" aria-hidden>
                        ▸
                      </span>
                      {r}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-2">
          <div className="prose-tgc">
            <h2 className="t-h2">What a Techeve internship looks like</h2>
            <div className="mt-5 text-ink-muted">
              <p>
                You get a desk at TGC (or a seat on our online cohort), a
                mentor, and a weekly review. Development interns ship features.
                Design interns make what goes on the projector and on Instagram.
                Content interns run the studio and our socials.
              </p>
              <ul>
                <li>Offline in Jaipur at TGC, or fully online</li>
                <li>
                  Paid and unpaid roles, depending on track and experience
                </li>
                <li>45-day and 4-month tracks</li>
                <li>
                  Certificate, portfolio work and a reference from Techeve
                </li>
                <li>
                  Top interns are offered paid roles and freelance work with
                  partner clients
                </li>
              </ul>
            </div>
          </div>
          <div className="panel p-7">
            <h3 className="t-h3">Want to learn first?</h3>
            <p className="mt-2 text-ink-muted">
              Techeve Academy runs the MERN stack and Data Science & AI/ML
              programs, taught in person at TGC. Many interns start as students.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={site.links.academy}
                target="_blank"
                rel="noopener"
                className="btn btn-primary"
              >
                Go to Techeve Academy
              </a>
              <a
                href={site.links.techeve}
                target="_blank"
                rel="noopener"
                className="btn btn-ghost"
              >
                Visit techeve.in
              </a>
            </div>
          </div>
        </div>
      </section>

      <section
        id="apply"
        className="scroll-mt-20 border-t border-line py-16 md:py-20"
      >
        <div className="wrap grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="t-h2">Apply for an internship</h2>
            <p className="measure mt-4 text-ink-muted">
              Pick a track and tell us a little about yourself. Portfolio or
              GitHub links help.
            </p>
          </div>
          <EnquiryForm
            kinds={[
              {
                id: "internship-development",
                label: "Development (MERN / Next.js)",
              },
              { id: "internship-blockchain", label: "Blockchain & Web3" },
              { id: "internship-data", label: "Data science / AI-ML" },
              { id: "internship-design", label: "Design" },
              { id: "internship-content", label: "Content & social media" },
              { id: "job", label: "Full-time job at Techeve" },
            ]}
            showDate={false}
            showGuests={false}
            messageLabel="College / experience, and links to your work"
            submitLabel="Send application"
            extraField={{
              name: "mode",
              label: "Mode",
              options: ["Offline at TGC Jaipur", "Online", "Either"],
            }}
          />
        </div>
      </section>

      <section className="pb-16 md:pb-20">
        <div className="wrap">
          <PhotoMosaic
            photos={[
              img.awsWorkshopTerminal,
              img.academyGitWorkshop,
              img.academyInstructorGit,
              img.coworkingTeamLaptops,
              img.awsWorkshopHosts,
            ]
              .map((src) => gallery.find((g) => g.src === src)!)
              .filter(Boolean)}
          />
        </div>
      </section>

      <section className="border-t border-line py-16 md:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <h2 className="t-h2">Internship questions</h2>
          <FaqList items={faqs.filter((f) => f.topic === "Internships")} />
        </div>
      </section>

      <CtaBand
        title="Start where Jaipur’s builders sit"
        body="Apply above, or come in for a workshop and meet the team first."
        primary={{ href: "#apply", label: "Apply now" }}
        secondary={{ href: "/events-workshops-jaipur", label: "See workshops" }}
      />
    </>
  );
}
