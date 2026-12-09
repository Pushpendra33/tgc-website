import type { Metadata } from "next";
import { site } from "./site";

/** Core local-intent keywords. Each page adds its own on top. */
export const baseKeywords = [
  "Techeve",
  "TechEve",
  "Techeve Gaming and Coworking",
  "Techeve Gaming & Coworking",
  "TGC Jaipur",
  "Techeve Jaipur",
  "Techeve Academy Jaipur",
  "gaming and coworking space in Jaipur",
  "first gaming coworking space Jaipur",
  "best community in Jaipur",
  "tech community Jaipur",
  "things to do in Jaipur with friends",
];

export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
}): Metadata {
  const url = opts.path === "" ? `${site.url}/` : `${site.url}${opts.path}`;
  const ogImage = opts.image ?? `/api/og?title=${encodeURIComponent(opts.title)}`;
  return {
    title: opts.title,
    description: opts.description,
    keywords: [...(opts.keywords ?? []), ...baseKeywords],
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      siteName: site.name,
      title: opts.title,
      description: opts.description,
      locale: "en_IN",
      images: [{ url: ogImage, width: 1200, height: 630, alt: opts.title }],
    },
    twitter: {
      card: "summary_large_image",
      site: "@techevein",
      title: opts.title,
      description: opts.description,
      images: [ogImage],
    },
  };
}
