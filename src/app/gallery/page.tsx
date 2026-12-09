import type { Metadata } from "next";
import { GalleryGrid } from "@/components/sections/GalleryGrid";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { gallery } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Gallery — Inside TGC Jaipur",
  description: "Photos of the TGC coworking floor, gaming zone, meeting room and Techeve events in Jaipur.",
  path: "/gallery",
  keywords: ["TGC Jaipur photos", "coworking space Jaipur photos", "gaming zone Jaipur photos"],
});

export default function Page() {
  return (
    <>
      <section className="wrap py-12 md:py-16">
        <Breadcrumbs items={[{ name: "Gallery", path: "/gallery" }]} />
        <h1 className="t-hero mt-5">Inside TGC</h1>
        <p className="t-lead measure mt-5 text-ink-muted">
          The coworking floor, the gaming zone, the meeting room and a few of our favourite nights. More on{" "}
          <a className="link text-ink" href={site.social.instagram} target="_blank" rel="noopener">
            @tgc.in
          </a>
          .
        </p>
        <div className="mt-10">
          <GalleryGrid photos={gallery} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
