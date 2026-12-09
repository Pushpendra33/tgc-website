import { faqs as allFaqs, type Faq } from "@/content/faqs";
import { services, unitLabel } from "./services";
import { fullAddress, site } from "./site";

const id = (frag: string) => `${site.url}/#${frag}`;

function postalAddress() {
  const a = site.address;
  return {
    "@type": "PostalAddress",
    ...(a.street ? { streetAddress: [a.street, a.locality].filter(Boolean).join(", ") } : {}),
    addressLocality: a.city,
    addressRegion: a.region,
    ...(a.postalCode ? { postalCode: a.postalCode } : {}),
    addressCountry: a.country,
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.links.techeve}/#organization`,
    name: "Techeve",
    alternateName: ["TechEve", "Techeve Jaipur", "Techeve Academy", "Techeve Gaming and Coworking", "TGC"],
    url: site.links.techeve,
    logo: `${site.url}/brand/tgc-logo-wordmark-dark.png`,
    email: site.email,
    sameAs: [
      site.links.academy,
      site.social.instagram,
      site.social.instagramTecheve,
      site.social.linkedin,
      site.social.x,
      site.social.youtube,
    ].filter(Boolean),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": id("website"),
    name: site.name,
    alternateName: ["TGC", "TGC Jaipur", "Techeve Gaming & Coworking", "Techeve Gaming and Coworking", "Techeve"],
    url: `${site.url}/`,
    inLanguage: "en-IN",
    publisher: { "@id": `${site.links.techeve}/#organization` },
  };
}

export function localBusinessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EntertainmentBusiness"],
    "@id": id("tgc"),
    name: site.name,
    alternateName: [
      "TGC",
      "TGC Jaipur",
      "Techeve",
      "Techeve TGC",
      "Techeve Gaming and Coworking",
      "Techeve Gaming & Co-Working",
      "Techeve Coworking Jaipur",
      "Techeve Gaming Zone Jaipur",
    ],
    slogan: site.tagline,
    description: site.description,
    url: `${site.url}/`,
    image: [`${site.url}/images/coworking-long-table.webp`, `${site.url}/images/gaming-table-tennis-group.webp`, `${site.url}/images/meeting-projector.webp`],
    logo: `${site.url}/brand/tgc-logo-full-dark.png`,
    ...(site.phone ? { telephone: site.phone } : {}),
    email: site.email,
    priceRange: "₹99 – ₹4,999",
    currenciesAccepted: "INR",
    paymentAccepted: "UPI, Credit Card, Debit Card, Net Banking, Cash",
    address: postalAddress(),
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    hasMap: site.mapsUrl,
    areaServed: { "@type": "City", name: "Jaipur" },
    parentOrganization: { "@id": `${site.links.techeve}/#organization` },
    brand: { "@id": `${site.links.techeve}/#organization` },
    knowsAbout: [
      "Coworking space in Jaipur",
      "Gaming zone in Jaipur",
      "Table tennis in Jaipur",
      "Podcast and photoshoot studio in Jaipur",
      "Tech internships and hackathons in Jaipur",
      "Startup incubation in Jaipur",
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: site.hours.weekdays.open,
        closes: site.hours.weekdays.close,
      },
    ],
    amenityFeature: [
      "Free Wi-Fi", "Air conditioning", "Projector", "Table tennis", "Chess", "Carrom", "Board games",
      "Podcast set", "Kitchen", "Washroom", "Hot and cold water dispenser", "Conference table for 20", "Drop-down projector screen",
    ].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    sameAs: [site.social.instagram, site.social.linkedin, site.social.x].filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Spaces at TGC",
      itemListElement: services.map((s) => ({
        "@type": "OfferCatalog",
        name: s.name,
        itemListElement: s.plans.map((p) => ({
          "@type": "Offer",
          name: `${s.name} — ${p.label}`,
          price: p.price,
          priceCurrency: "INR",
          description: `${unitLabel(p)}. ${p.includes.join(", ")}`,
          url: `${site.url}${s.slug}`,
          availability: "https://schema.org/InStock",
        })),
      })),
    },
  };
}

export function serviceSchema(serviceId: string, description: string) {
  const s = services.find((x) => x.id === serviceId);
  if (!s) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${s.name} in Jaipur`,
    serviceType: s.name,
    description,
    provider: { "@id": id("tgc") },
    areaServed: { "@type": "City", name: "Jaipur" },
    url: `${site.url}${s.slug}`,
    offers: s.plans.map((p) => ({
      "@type": "Offer",
      name: p.label,
      price: p.price,
      priceCurrency: "INR",
      description: unitLabel(p),
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.path}`,
    })),
  };
}

export function faqSchema(list: Faq[] = allFaqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: list.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export { fullAddress };
