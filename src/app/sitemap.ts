import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const pages: {
  path: string;
  priority: number;
  freq: MetadataRoute.Sitemap[number]["changeFrequency"];
  images?: string[];
}[] = [
  {
    path: "",
    priority: 1,
    freq: "weekly",
    images: [
      "/images/coworking-long-table.webp",
      "/images/gaming-table-tennis-group.webp",
      "/images/room-overview.webp",
      "/images/room-techeve-sign.webp",
    ],
  },
  {
    path: "/coworking-space-jaipur",
    priority: 0.95,
    freq: "monthly",
    images: ["/images/coworking-long-table.webp", "/images/coworking-focus.webp", "/images/room-east-desks.webp"],
  },
  {
    path: "/gaming-zone-jaipur",
    priority: 0.95,
    freq: "monthly",
    images: [
      "/images/gaming-table-tennis-group.webp",
      "/images/gaming-tt-rally-1.webp",
      "/images/gaming-tt-rally-4.webp",
      "/images/gaming-carrom-1.webp",
      "/images/gaming-chess-1.webp",
    ],
  },
  {
    path: "/internships-jaipur",
    priority: 0.9,
    freq: "weekly",
    images: ["/images/academy-class.webp", "/images/coworking-collab.webp"],
  },
  {
    path: "/podcast-studio-jaipur",
    priority: 0.85,
    freq: "monthly",
    images: ["/images/room-north-wall.webp", "/images/room-techeve-sign.webp"],
  },
  {
    path: "/meeting-room-jaipur",
    priority: 0.85,
    freq: "monthly",
    images: ["/images/meeting-projector.webp", "/images/meeting-table.webp", "/images/room-screen-down.webp"],
  },
  {
    path: "/party-venue-jaipur",
    priority: 0.85,
    freq: "monthly",
    images: ["/images/event-group.webp", "/images/gaming-table-tennis-group.webp"],
  },
  {
    path: "/movie-screening-jaipur",
    priority: 0.8,
    freq: "monthly",
    images: ["/images/room-screen-down.webp", "/images/meeting-projector.webp"],
  },
  {
    path: "/startup-incubation-jaipur",
    priority: 0.8,
    freq: "monthly",
    images: ["/images/coworking-collab.webp", "/images/coworking-laptops.webp"],
  },
  {
    path: "/events-workshops-jaipur",
    priority: 0.8,
    freq: "weekly",
    images: [
      "/images/event-hackathon.webp",
      "/images/event-talk.webp",
      "/images/event-session.webp",
      "/images/iocl-tt-trials-crowd.webp",
      "/images/iocl-tt-trials-match.webp",
    ],
  },
  { path: "/pricing", priority: 0.8, freq: "monthly" },
  { path: "/book", priority: 0.75, freq: "monthly" },
  {
    path: "/gallery",
    priority: 0.65,
    freq: "monthly",
    images: [
      "/images/room-overview.webp",
      "/images/room-lounge-seating.webp",
      "/images/room-trophy-cabinet.webp",
      "/images/coworking-long-table.webp",
      "/images/gaming-table-tennis-group.webp",
      "/images/gaming-tt-rally-4.webp",
      "/images/iocl-tt-trials-crowd.webp",
      "/images/iocl-tt-trials-sheet.webp",
      "/images/meeting-projector.webp",
      "/images/event-group.webp",
    ],
  },
  { path: "/faq", priority: 0.65, freq: "monthly" },
  {
    path: "/about",
    priority: 0.6,
    freq: "monthly",
    images: ["/images/event-group.webp", "/images/academy-class.webp", "/images/team-1.webp"],
  },
  { path: "/contact", priority: 0.65, freq: "monthly", images: ["/images/room-stairs.webp"] },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return pages.map((p) => ({
    url: `${site.url}${p.path || "/"}`,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.priority,
    images: p.images?.map((img) => `${site.url}${img}`),
  }));
}
