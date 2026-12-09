import Link from "next/link";
import type { StaticImageData } from "next/image";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { PhotoMosaic } from "@/components/ui/PhotoMosaic";
import { RateCard } from "@/components/ui/RateCard";
import { faqs, type Faq } from "@/content/faqs";
import type { Photo } from "@/lib/images";
import { serviceSchema } from "@/lib/schema";
import { findService } from "@/lib/services";

export interface Highlight {
  emoji: string;
  title: string;
  text: string;
}

export function ServiceLayout({
  path,
  crumb,
  title,
  lead,
  image,
  imageAlt,
  aside,
  serviceId,
  schemaDescription,
  introTitle,
  intro,
  highlights,
  photos,
  faqTopic,
  ratesTitle = "Prices",
  children,
  cta,
}: {
  path: string;
  crumb: string;
  title: string;
  lead: string;
  image?: StaticImageData;
  imageAlt?: string;
  aside?: React.ReactNode;
  serviceId?: string;
  schemaDescription: string;
  introTitle: string;
  intro: React.ReactNode;
  highlights?: Highlight[];
  photos?: Photo[];
  faqTopic?: Faq["topic"] | Faq["topic"][];
  ratesTitle?: string;
  children?: React.ReactNode;
  cta?: React.ComponentProps<typeof CtaBand>;
}) {
  const topics = faqTopic ? (Array.isArray(faqTopic) ? faqTopic : [faqTopic]) : [];
  const pageFaqs = faqs.filter((f) => topics.includes(f.topic));
  const service = serviceId ? findService(serviceId) : undefined;
  const firstPlan = service?.plans[0];

  return (
    <>
      {serviceId && <JsonLd data={serviceSchema(serviceId, schemaDescription)} />}
      <PageHero title={title} lead={lead} crumbs={[{ name: crumb, path }]} image={image} imageAlt={imageAlt} aside={aside}>
        <Link href={firstPlan ? `/book?plan=${firstPlan.id}` : "/book"} className="btn btn-led">
          Book now
        </Link>
        {serviceId && (
          <Link href="#prices" className="btn btn-ghost">
            See prices
          </Link>
        )}
      </PageHero>

      <section className="tiles py-16 md:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1fr]">
          <div className="prose-tgc">
            <h2 className="t-h2">{introTitle}</h2>
            <div className="mt-5 text-ink-dark-muted">{intro}</div>
          </div>
          {highlights && (
            <ul className="grid content-start gap-3 sm:grid-cols-2">
              {highlights.map((h) => (
                <li key={h.title} className="panel p-5">
                  <span className="text-2xl" aria-hidden>
                    {h.emoji}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold">{h.title}</h3>
                  <p className="mt-1 text-sm text-ink-dark-muted">{h.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {serviceId && (
        <section id="prices" className="scroll-mt-20 py-16 md:py-20">
          <div className="wrap">
            <h2 className="t-h2">{ratesTitle}</h2>
            <p className="mt-3 text-ink-muted">Prices are per the plan shown. Pay online when you book.</p>
            <div className="mt-8">
              <RateCard serviceId={serviceId} />
            </div>
          </div>
        </section>
      )}

      {children}

      {photos && photos.length > 0 && (
        <section className="pb-16 md:pb-20">
          <div className="wrap">
            <h2 className="t-h2">From the floor</h2>
            <div className="mt-8">
              <PhotoMosaic photos={photos} tags={new Set(photos.map((p) => p.tag)).size > 1} />
            </div>
          </div>
        </section>
      )}

      {pageFaqs.length > 0 && (
        <section className="border-t border-line py-16 md:py-20">
          <div className="wrap grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <h2 className="t-h2">Good to know</h2>
            <FaqList items={pageFaqs} />
          </div>
        </section>
      )}

      <CtaBand {...cta} />
    </>
  );
}
