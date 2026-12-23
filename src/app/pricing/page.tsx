import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { RateCard } from "@/components/ui/RateCard";
import { GST_PERCENT, services } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pricing - Coworking, Gaming, Studio & Meeting Room Rates in Jaipur",
  description:
    "Every TGC price in one place: coworking ₹200/hr or ₹4,000/month, gaming ₹100/hr, podcast studio from ₹800/hr, meeting room ₹1,000/hr, movies from ₹100/person.",
  path: "/pricing",
  keywords: [
    "coworking space price Jaipur",
    "affordable coworking Jaipur",
    "studio rent price Jaipur",
    "meeting room price Jaipur",
  ],
});

export default function Page() {
  return (
    <>
      <section className="wrap py-12 md:py-16">
        <Breadcrumbs items={[{ name: "Pricing", path: "/pricing" }]} />
        <h1 className="t-hero mt-5">The rate card</h1>
        <p className="t-lead measure mt-5 text-ink-muted">
          What you see is what you pay
          {GST_PERCENT ? `, plus ${GST_PERCENT}% GST` : ""}. Parties and
          long-term incubation are quoted separately.
        </p>
        <nav aria-label="Jump to a space" className="mt-8 flex flex-wrap gap-2">
          {services.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="chip hover:border-led">
              <span aria-hidden>{s.emoji}</span> {s.name}
            </a>
          ))}
        </nav>
        <div className="mt-12 grid gap-14">
          {services.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="t-h2">{s.name}</h2>
                  <p className="mt-2 text-ink-muted">{s.short}</p>
                </div>
                <Link href={s.slug} className="link text-ink-muted">
                  About {s.name.toLowerCase()}
                </Link>
              </div>
              <RateCard serviceId={s.id} />
            </section>
          ))}
        </div>
      </section>
      <CtaBand
        title="Planning a party?"
        body="Birthdays, kitty parties and get-togethers are quoted with food. Send us the details."
        primary={{
          href: "/party-venue-jaipur#enquire",
          label: "Get a party quote",
        }}
        secondary={{ href: "/book", label: "Book a slot" }}
      />
    </>
  );
}
