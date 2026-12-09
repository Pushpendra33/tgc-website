import Image, { type StaticImageData } from "next/image";
import { Breadcrumbs } from "./Breadcrumbs";

export function PageHero({
  title,
  lead,
  crumbs,
  image,
  imageAlt,
  children,
  aside,
}: {
  title: string;
  lead: string;
  crumbs: { name: string; path: string }[];
  image?: StaticImageData;
  imageAlt?: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="led-glow pointer-events-none absolute inset-x-0 top-0 h-72" aria-hidden />
      <div className="wrap relative grid items-center gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div>
          <Breadcrumbs items={crumbs} />
          <h1 className="t-hero mt-5 lg:!text-[clamp(2.6rem,4.4vw,4.2rem)]">{title}</h1>
          <p className="t-lead measure mt-6 text-ink-muted">{lead}</p>
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
        {aside ??
          (image && (
            <div className="relative">
              <div className="led-strip absolute -top-3 left-6 right-6 z-10" aria-hidden />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-panel)] border border-line">
                <Image src={image} alt={imageAlt ?? ""} fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" placeholder="blur" />
              </div>
              <div className="slats absolute -bottom-3 -left-3 -z-10 h-2/3 w-1/2 rounded-[var(--radius-panel)] opacity-70" aria-hidden />
            </div>
          ))}
      </div>
    </section>
  );
}
