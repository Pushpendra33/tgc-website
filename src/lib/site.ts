/**
 * ONE place for every venue detail. Fill the empty strings before launch -
 * the address + phone feed Google (JSON-LD LocalBusiness), the footer,
 * the contact page and every booking confirmation email / WhatsApp.
 * Empty fields are simply hidden, never shown as placeholders.
 */
export const site = {
  name: "Techeve Gaming & Coworking",
  shortName: "TGC",
  legalName: "Techeve",
  tagline: "Work, play and create under one roof",
  description:
    "Jaipur's first gaming + coworking space by Techeve. Affordable coworking from ₹200/hour, table tennis, chess and carrom, a podcast & photoshoot studio, a projector meeting room, movie screenings, party bookings, internships and startup incubation - all under one roof.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://tgc.techeve.in",

  // ── Contact (fill these) ───────────────────────────────────────────
  phone: "+91-6376368237", // e.g. "+91 98XXXXXXXX"  (used in tel: links + JSON-LD)
  whatsapp: "916376368237", // digits only with country code, e.g. "9198XXXXXXXX"
  email: "techevejaipur@gmail.com",
  address: {
    street: "11 - A, New Colony 2", // e.g. "Plot 12, 1st floor, XYZ Road"
    locality: "Shyam Vihar, Malviya nagar", // e.g. "Malviya Nagar"
    city: "Jaipur",
    region: "Rajasthan",
    postalCode: "302017", // e.g. "302017"
    country: "IN",
  },
  geo: { lat: 26.9124, lng: 75.7873 }, // replace with the exact pin from Google Maps
  mapsUrl: "https://share.google/vvxffGqalZCle1Kcz",
  mapsEmbedUrl: "", // Google Maps → Share → Embed a map → paste the src="" URL here

  hours: {
    weekdays: { open: "06:00", close: "23:00" },
    note: "6 am – 11 pm daily",
  },

  // ── Techeve ecosystem links ────────────────────────────────────────
  links: {
    techeve: "https://www.techeve.in",
    academy: "https://www.techeve.in/academy",
    academyPrograms: "https://www.techeve.in/academy#programs",
    events: "https://www.techeve.in/events",
  },
  social: {
    instagram: "https://www.instagram.com/tgc.in",
    instagramTecheve: "https://www.instagram.com/techevein",
    linkedin: "https://www.linkedin.com/company/techeve",
    x: "https://x.com/techevein",
    youtube: "https://www.youtube.com/@techevein",
    reddit:
      "https://www.reddit.com/user/techevein/?utm_source=share&utm_medium=web3x&utm_name=web3xcss&utm_term=1&utm_content=share_button",
  },
} as const;

export function fullAddress(): string {
  const a = site.address;
  return [a.street, a.locality, a.city, a.region, a.postalCode]
    .filter(Boolean)
    .join(", ");
}

export function whatsappLink(text: string): string | null {
  const digits = site.whatsapp.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function avengerzLink(): string {
  return (
    process.env.NEXT_PUBLIC_AVENGERZ_URL ||
    whatsappLink(
      "Hi TGC! Add me to the AvengerZ group for Road to Doomsday updates.",
    ) ||
    "/contact"
  );
}
