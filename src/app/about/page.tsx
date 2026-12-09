import type { Metadata } from "next";
import Image from "next/image";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About TGC - Jaipur’s First Gaming + Coworking Space by Techeve",
  description:
    "TGC is Techeve’s home in Jaipur: a coworking space, gaming zone, studio and community venue for students, developers and founders.",
  path: "/about",
  keywords: [
    "about Techeve",
    "Techeve Jaipur community",
    "first gaming coworking space Jaipur",
  ],
});

export default function Page() {
  return (
    <>
      <section className="wrap grid gap-12 py-12 md:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <div>
          <Breadcrumbs items={[{ name: "About", path: "/about" }]} />
          <h1 className="t-hero mt-5">
            Why we put a ping-pong table next to the desks
          </h1>
          <div className="prose-tgc t-lead measure mt-8 text-ink-muted">
            <p>
              Techeve started as a Jaipur community for students, developers and
              founders - organising events, hackathons and workshops across the
              city’s colleges. We kept needing one place to work, teach and hang
              out. So we built it.
            </p>
            <p>
              TGC opened in October 2025 and relaunched as TGC 2.0 a year later
              with a new interior: wood-slat walls, fold-down desks, a podcast
              set, a drop-down projector screen and a kitchen. It’s one 400 sq
              ft basement room where everything converts - the table tennis
              table is also our conference table - and that’s on purpose: the
              best conversations here happen over a rally, not in a meeting.
            </p>
            <p>
              Today TGC hosts coworkers, Techeve Academy classes, interns,
              startups and weekly events. It’s also open for anyone who wants a
              good desk, a game with friends, a studio for their podcast or a
              room for their party.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={site.links.techeve}
              target="_blank"
              rel="noopener"
              className="btn btn-primary"
            >
              About Techeve
            </a>
            <a
              href={site.links.academy}
              target="_blank"
              rel="noopener"
              className="btn btn-ghost"
            >
              Techeve Academy
            </a>
          </div>
        </div>
        <div className="grid gap-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] border border-line">
            <Image
              src={img.eventGroup}
              alt="The Techeve community at TGC Jaipur"
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              placeholder="blur"
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="relative aspect-square overflow-hidden rounded-xl border border-line">
              <Image
                src={img.academyClass}
                alt="Techeve Academy class at TGC"
                fill
                sizes="240px"
                placeholder="blur"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-xl border border-line">
              <Image
                src={img.ttGroup}
                alt="Table tennis at TGC"
                fill
                sizes="240px"
                placeholder="blur"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
