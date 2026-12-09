import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const pages: { path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1, freq: "weekly" },
  { path: "/coworking-space-jaipur", priority: 0.95, freq: "monthly" },
  { path: "/gaming-zone-jaipur", priority: 0.95, freq: "monthly" },
  { path: "/internships-jaipur", priority: 0.9, freq: "weekly" },
  { path: "/podcast-studio-jaipur", priority: 0.85, freq: "monthly" },
  { path: "/meeting-room-jaipur", priority: 0.85, freq: "monthly" },
  { path: "/party-venue-jaipur", priority: 0.85, freq: "monthly" },
  { path: "/movie-screening-jaipur", priority: 0.8, freq: "monthly" },
  { path: "/startup-incubation-jaipur", priority: 0.8, freq: "monthly" },
  { path: "/events-workshops-jaipur", priority: 0.8, freq: "weekly" },
  { path: "/pricing", priority: 0.8, freq: "monthly" },
  { path: "/book", priority: 0.75, freq: "monthly" },
  { path: "/gallery", priority: 0.6, freq: "monthly" },
  { path: "/faq", priority: 0.6, freq: "monthly" },
  { path: "/about", priority: 0.5, freq: "yearly" },
  { path: "/contact", priority: 0.6, freq: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return pages.map((p) => ({
    url: `${site.url}${p.path}`,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.priority,
    images: p.path === "" ? [`${site.url}/images/coworking-long-table.webp`, `${site.url}/images/gaming-table-tennis-group.webp`] : undefined,
  }));
}
