import type { Metadata } from "next";
import Image from "next/image";
import { EnquiryForm } from "@/components/booking/EnquiryForm";
import { img } from "@/lib/images";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { pageMetadata } from "@/lib/seo";
import { fullAddress, site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact & Directions - TGC Jaipur",
  description:
    "Find TGC (Techeve Gaming & Coworking) in Jaipur. Timings, directions on Google Maps, phone, WhatsApp and email.",
  path: "/contact",
  keywords: [
    "TGC Jaipur address",
    "Techeve contact",
    "coworking space near me Jaipur",
  ],
});

export default function Page() {
  const wa = whatsappLink("Hi TGC! I have a question.");
  return (
    <section className="wrap py-12 md:py-16">
      <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} />
      <h1 className="t-hero mt-5">Come say hi</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="grid content-start gap-6">
          <address className="panel grid gap-4 p-6 not-italic">
            <div>
              <h2 className="label text-ink-muted">Address</h2>
              <p className="mt-1 font-display text-lg font-semibold text-ink">{site.name} ({site.shortName})</p>
              <p className="text-lg">
                {fullAddress() ||
                  `${site.address.city}, ${site.address.region}`}
              </p>
              <a
                href={site.mapsUrl}
                target="_blank"
                rel="noopener"
                className="btn btn-led mt-3 !py-2.5"
              >
                Get directions
              </a>
            </div>
            <div>
              <h2 className="label text-ink-muted">Timings</h2>
              <p>{site.hours.note}</p>
            </div>
            <div className="flex flex-wrap gap-6">
              {site.phone && (
                <div>
                  <h2 className="label text-ink-muted">Call</h2>
                  <a className="link" href={`tel:${site.phone}`}>
                    {site.phone}
                  </a>
                </div>
              )}
              {wa && (
                <div>
                  <h2 className="label text-ink-muted">WhatsApp</h2>
                  <a className="link" href={wa} target="_blank" rel="noopener">
                    Message us
                  </a>
                </div>
              )}
              <div>
                <h2 className="label text-ink-muted">Email</h2>
                <a className="link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </div>
            </div>
          </address>
          <figure className="grid grid-cols-[7rem_1fr] items-center gap-4 rounded-[var(--radius-panel)] border border-line p-3">
            <div className="relative aspect-[3/4] overflow-hidden rounded-lg">
              <Image
                src={img.stairs}
                alt="Stairs down into the TGC basement"
                fill
                sizes="112px"
                placeholder="blur"
                className="object-cover"
              />
            </div>
            <figcaption className="text-ink-muted">
              <span className="block font-display text-lg font-semibold text-ink">
                We&apos;re in the basement
              </span>
              Take the stairs down from street level. The whole space is one
              room at the bottom.
            </figcaption>
          </figure>
          {site.mapsEmbedUrl && (
            <iframe
              title="TGC on Google Maps"
              src={site.mapsEmbedUrl}
              className="h-80 w-full rounded-[var(--radius-panel)] border border-line"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          )}
        </div>
        <div>
          <h2 className="t-h3 mb-4">Send us a message</h2>
          <EnquiryForm
            kinds={[
              { id: "contact", label: "General question" },
              { id: "coworking-team", label: "Coworking for a team" },
              { id: "studio-series", label: "Studio for a series" },
              { id: "partnership", label: "Partnership / sponsorship" },
            ]}
            showGuests={false}
            showDate={false}
            messageLabel="Your message"
            submitLabel="Send message"
          />
        </div>
      </div>
    </section>
  );
}
