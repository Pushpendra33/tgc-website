import type { Metadata } from "next";
import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { gallery, videos } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Gallery - Photos & Videos Inside TGC Jaipur",
  description:
    "Photos and videos of the TGC coworking floor, table tennis matches, IOCL sports trials, meeting room and Techeve events in Jaipur.",
  path: "/gallery",
  keywords: [
    "TGC Jaipur photos",
    "IOCL table tennis trials Jaipur",
    "coworking space Jaipur photos",
    "gaming zone Jaipur videos",
  ],
});

export default function Page() {
  return (
    <>
      <section className="wrap py-12 md:py-16">
        <Breadcrumbs items={[{ name: "Gallery", path: "/gallery" }]} />
        <h1 className="t-hero mt-5">Inside TGC</h1>
        <p className="t-lead measure mt-5 text-ink-muted">
          Pick a category to explore every setup at TGC — coworking, table
          tennis &amp; board games, movie nights, the podcast studio, meeting
          room, and workshops. More on{" "}
          <a
            className="link text-ink"
            href={site.social.instagram}
            target="_blank"
            rel="noopener"
          >
            @tgc.in
          </a>
          .
        </p>
        <div className="mt-10">
          <GalleryGrid photos={gallery} videos={videos} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
