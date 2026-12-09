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
    icons: [{ src: "/favicon.png", sizes: "1024x1024", type: "image/png" }],
  };
}
