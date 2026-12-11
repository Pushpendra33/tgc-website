import Link from "next/link";
import { mainNav, spacesNav } from "@/lib/nav";
import { fullAddress, site } from "@/lib/site";
import Image from "next/image";
import fullLogo from "../../../public/brand/tgc-logo-full-light.png";

export function Footer() {
  const address = fullAddress();
  return (
    <footer className="relative mt-0 bg-graphite-deep">
      <div className="slats h-3 opacity-90" aria-hidden />
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Image
            src={fullLogo}
            alt="Techeve Gaming and Co-working logo"
            className="h-auto w-56"
            sizes="224px"
          />
          <p className="mt-4 max-w-xs text-ink-muted">
            Techeve Gaming &amp; Coworking (TGC) - Jaipur&apos;s first gaming +
            coworking space. Work, play and create under one roof.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a
              className="chip hover:border-led"
              href={site.links.techeve}
              target="_blank"
              rel="noopener"
            >
              techeve.in
            </a>
            <a
              className="chip hover:border-led"
              href={site.links.academy}
              target="_blank"
              rel="noopener"
            >
              Techeve Academy
            </a>
          </div>
        </div>

        <div>
          <h2 className="font-display text-base text-ink">Spaces</h2>
          <ul className="mt-4 grid gap-2 text-ink-muted">
            {spacesNav.map((s) => (
              <li key={s.href}>
                <Link className="hover:text-ink" href={s.href}>
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-base text-ink">TGC</h2>
          <ul className="mt-4 grid gap-2 text-ink-muted">
            {mainNav.map((n) => (
              <li key={n.href}>
                <Link className="hover:text-ink" href={n.href}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className="hover:text-ink" href="/about">
                About
              </Link>
            </li>
            <li>
              <Link className="hover:text-ink" href="/book">
                Book online
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-base text-ink">Visit</h2>
          <address className="mt-4 grid gap-2 not-italic text-ink-muted">
            <span>Techeve Gaming & Coworking</span>
            <span>
              {address || `${site.address.city}, ${site.address.region}`}
            </span>
            <span>{site.hours.note}</span>
            {site.phone && (
              <a className="hover:text-ink" href={`tel:${site.phone}`}>
                {site.phone}
              </a>
            )}
            <a className="hover:text-ink" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <a
              className="link mt-1 text-ink"
              href={site.mapsUrl}
              target="_blank"
              rel="noopener"
            >
              Get directions
            </a>
          </address>
          <div className="mt-6 flex gap-4 text-sm text-ink-muted">
            <a
              className="hover:text-ink"
              href={site.social.instagram}
              target="_blank"
              rel="noopener"
            >
              Instagram
            </a>
            <a
              className="hover:text-ink"
              href={site.social.linkedin}
              target="_blank"
              rel="noopener"
            >
              LinkedIn
            </a>
            <a
              className="hover:text-ink"
              href={site.social.x}
              target="_blank"
              rel="noopener"
            >
              X
            </a>
            <a
              className="hover:text-ink"
              href={site.social.youtube}
              target="_blank"
              rel="noopener"
            >
              Youtube
            </a>
            <a
              className="hover:text-ink"
              href={site.social.reddit}
              target="_blank"
              rel="noopener"
            >
              Reddit
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-col gap-2 py-6 text-sm text-ink-muted sm:flex-row sm:justify-between">
          <span>
            © {new Date().getFullYear()} Techeve. All rights reserved.
          </span>
          <span>Best coworking, gaming & internship space in Jaipur.</span>
        </div>
      </div>
    </footer>
  );
}
