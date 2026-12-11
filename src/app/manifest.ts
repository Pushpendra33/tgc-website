import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TGC — Techeve Gaming & Coworking",
    short_name: "TGC Jaipur",
    description: "Jaipur's first gaming + coworking space.",
    start_url: "/",
    display: "standalone",
    background_color: "#1c1d21",
    theme_color: "#1c1d21",
    icons: [
      { src: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/favicon.png", sizes: "384x384", type: "image/png" },
    ],
  };
}
