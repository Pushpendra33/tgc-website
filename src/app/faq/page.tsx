import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CtaBand } from "@/components/ui/CtaBand";
import { FaqList } from "@/components/ui/FaqList";
import { JsonLd } from "@/components/ui/JsonLd";
import { faqs, type Faq } from "@/content/faqs";
import { faqSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQ - Prices, Timings, Booking & More",
  description:
    "Answers about TGC Jaipur: coworking and gaming prices, timings, studio kits, meeting room capacity, parties, internships and online booking.",
  path: "/faq",
  keywords: ["TGC Jaipur timings", "coworking price Jaipur", "TGC booking"],
});

const order: Faq["topic"][] = [
  "General",
  "Coworking",
  "Gaming",
  "Studio",
  "Meeting & movies",
  "Parties",
  "Internships",
  "Booking & payment",
];

export default function Page() {
  return (
    <>
      <JsonLd data={faqSchema(faqs)} />
      <section className="wrap py-12 md:py-16">
        <Breadcrumbs items={[{ name: "FAQ", path: "/faq" }]} />
        <h1 className="t-hero mt-5">Questions, answered</h1>
        <div className="mt-12 grid gap-14">
          {order.map((topic) => {
            const items = faqs.filter((f) => f.topic === topic);
            if (!items.length) return null;
            return (
              <div
                key={topic}
                className="grid gap-6 lg:grid-cols-[0.6fr_1.4fr]"
              >
                <h2 className="t-h3 text-led">{topic}</h2>
                <FaqList items={items} schema={false} />
              </div>
            );
          })}
        </div>
      </section>
      <CtaBand
        title="Still curious?"
        body="Message us on WhatsApp or drop by between 6 am and 11 pm. Night bookings are also available as per requirement."
        secondary={{ href: "/contact", label: "Contact us" }}
      />
    </>
  );
}
