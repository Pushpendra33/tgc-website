import type { Metadata } from "next";
import { ServiceLayout } from "@/components/sections/ServiceLayout";
import { gallery, img } from "@/lib/images";
import { pageMetadata } from "@/lib/seo";

const path = "/podcast-studio-jaipur";

export const metadata: Metadata = pageMetadata({
  title: "Podcast & Photoshoot Studio in Jaipur from ₹800/hr",
  description:
    "Rent a lit, air-conditioned podcast and photoshoot studio in Jaipur. Studio only ₹800/hr, with 2 Hollyland mics + iPhone ₹1,500/hr, with pro camera ₹3,000/hr. Raw footage included.",
  path,
  keywords: [
    "podcast studio in Jaipur",
    "podcast studio on rent Jaipur",
    "photoshoot studio Jaipur",
    "studio for reels Jaipur",
    "YouTube studio Jaipur",
    "video shoot studio Jaipur",
    "content creator studio Jaipur",
  ],
});

export default function Page() {
  return (
    <ServiceLayout
      path={path}
      crumb="Podcast & photo studio"
      title="A podcast and photo set you can book by the hour"
      lead="The wood-slat north wall with the lit Techeve sign is your backdrop: screen rolled up, ring light on, AC running. Bring your own gear, or take our Hollyland mic and camera kits and leave with raw footage."
      image={img.podcastStudioMic}
      imageAlt="Creator recording a podcast with wireless Hollyland mic in front of the wood-slat wall at TGC Jaipur"
      serviceId="studio"
      schemaDescription="Air-conditioned podcast, reels and photoshoot studio in Jaipur with optional Hollyland mics, iPhone and professional camera kits."
      introTitle="Record, shoot, and go home with the footage"
      intro={
        <>
          <p>
            The TGC studio is the north wall of our room: warm wood slats, an LED cove and the lit Techeve sign, with the projector screen
            rolled up out of frame. We keep the table tennis table quiet while you record. It’s set up for two-person podcasts, interviews, YouTube videos, reels and product or
            portrait photoshoots. Corporate-look chairs come as standard and we arrange them to your setup.
          </p>
          <p>
            Pick the kit you need. Studio only is ₹800 an hour for creators who bring their own mic and camera. The iPhone kit at ₹1,500 adds two
            Hollyland wireless mics and an iPhone camera rig. The pro kit at ₹3,000 adds a professional camera alongside the iPhone. On both kit
            plans you take the raw footage home.
          </p>
        </>
      }
      highlights={[
        { emoji: "💡", title: "Lit set", text: "Soft, even lighting that flatters on camera." },
        { emoji: "❄️", title: "Air-conditioned", text: "Stay cool through long takes under the lights." },
        { emoji: "🎙️", title: "Hollyland mics", text: "Two wireless lavs on the kit plans." },
        { emoji: "🎥", title: "Camera kits", text: "iPhone rig or a pro camera + iPhone." },
        { emoji: "🪑", title: "Corporate chairs", text: "Arranged the way your show needs." },
        { emoji: "💾", title: "Raw footage", text: "Handed over on both kit plans." },
      ]}
      photos={[img.podcastStudioMic, img.studioAcousticGuitar, img.techeveSign, img.northWall, img.slatWall].map((src) => gallery.find((g) => g.src === src)!).filter(Boolean)}
      faqTopic="Studio"
      cta={{ title: "Book your first episode", body: "Pick a kit, pick an hour, show up and press record.", primary: { href: "/book?plan=studio-iphone", label: "Book the studio" }, secondary: { href: "/contact", label: "Ask about a series" } }}
    />
  );
}
