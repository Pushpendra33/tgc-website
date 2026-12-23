/**
 * Service catalog + pricing. Shared by the UI and the booking API, so the
 * price a visitor sees is exactly the price the server charges.
 * Change prices, capacities or hours here only.
 */

/**
 * TGC is ONE ~400 sq ft basement room that changes setup. Bookings claim the
 * parts of the room they use, so setups that share a part can't overlap:
 *  - desks:  fold-down coworking desks on the east + west walls (shared seats)
 *  - centre: the table tennis table in the middle (shared by players, or taken
 *            whole when it's covered with the mat as a conference table)
 *  - screen: the north wall - podcast set + drop-down projector screen
 */
export type Resource = "desks" | "centre" | "screen";

export interface Claim {
  resource: Resource;
  mode: "shared" | "exclusive";
}

/** How a plan is charged. */
export type PriceUnit =
  | "per_person_hour" // price × persons × hours
  | "per_hour" // price × hours (whole space)
  | "per_person" // price × persons (fixed-length slot)
  | "per_booking" // flat price for a fixed-length slot
  | "per_person_month" // monthly membership × persons
  | "per_person_day"; // full-day pass × persons

export type BookingMode = "slot" | "package";

export interface Plan {
  id: string;
  label: string;
  price: number; // INR
  unit: PriceUnit;
  mode: BookingMode;
  /** Which parts of the room this plan uses. */
  claims: Claim[];
  /** Fixed slot length in hours (per_person / per_booking / per_person_day). */
  fixedHours?: number;
  minHours?: number;
  maxHours?: number;
  minPersons?: number;
  maxPersons?: number;
  /** 0 = Sunday … 6 = Saturday. Defaults to every day. */
  days?: number[];
  /** Booking window for this plan, 24h clock. Defaults to venue hours. */
  open?: number;
  close?: number;
  includes: string[];
  note?: string;
  /** Group price override: when persons >= threshold use this per-person price. */
  groupPrice?: { minPersons: number; price: number };
}

export interface Service {
  id: string;
  name: string;
  slug: string; // page path
  short: string;
  emoji: string;
  plans: Plan[];
}

export const VENUE_OPEN = 6;
export const VENUE_CLOSE = 23;
const WEEKDAYS = [1, 2, 3, 4, 5];
const WEEKEND = [0, 6];

/** Heads that can share a part of the room at the same hour (for "shared" claims). */
export const RESOURCE_CAPACITY: Record<Resource, number> = {
  desks: 10, // 3 fold-down desks on the east wall + 1 on the west wall
  centre: 8, // players around the table tennis table / board games
  screen: 1,
};

const DESKS: Claim = { resource: "desks", mode: "shared" };
const CENTRE_SHARED: Claim = { resource: "centre", mode: "shared" };
const CENTRE: Claim = { resource: "centre", mode: "exclusive" };
const SCREEN: Claim = { resource: "screen", mode: "exclusive" };
const ALL_DESKS: Claim = { resource: "desks", mode: "exclusive" };

export const services: Service[] = [
  {
    id: "coworking",
    name: "Coworking space",
    slug: "/coworking-space-jaipur",
    short: "Fold-down desks along the walls, fast Wi-Fi, AC and chai on tap.",
    emoji: "💻",
    plans: [
      {
        id: "cowork-hourly",
        label: "Hourly desk",
        price: 200,
        unit: "per_person_hour",
        mode: "slot",
        claims: [DESKS],
        minHours: 1,
        maxHours: 8,
        minPersons: 1,
        maxPersons: 10,
        days: WEEKDAYS,
        includes: [
          "High-speed Wi-Fi",
          "AC seating",
          "Common gaming area access",
          "Chai or coffee as needed",
          "Hot & cold water dispenser",
          "Water bottles",
        ],
      },
      {
        id: "cowork-monthly",
        label: "Monthly desk",
        price: 4000,
        unit: "per_person_month",
        mode: "package",
        claims: [DESKS],
        minPersons: 1,
        maxPersons: 10,
        includes: [
          "5-day working week",
          "Up to 7–8 hrs a day (6 am – 11 pm)",
          "Wi-Fi, AC, water",
          "Common gaming area access",
          "Projector for meetings",
        ],
      },
      {
        id: "cowork-monthly-chai",
        label: "Monthly desk + chai",
        price: 5000,
        unit: "per_person_month",
        mode: "package",
        claims: [DESKS],
        minPersons: 1,
        maxPersons: 10,
        includes: ["Everything in Monthly desk", "Chai or coffee twice a day"],
      },
      {
        id: "cowork-weekend",
        label: "Weekend day (members)",
        price: 500,
        unit: "per_person_day",
        mode: "slot",
        claims: [DESKS],
        fixedHours: 8,
        minPersons: 1,
        maxPersons: 10,
        days: WEEKEND,
        open: 10,
        close: 18,
        includes: ["Full Saturday or Sunday", "Subject to slot availability"],
        note: "For existing TGC coworkers only. We verify membership at check-in.",
      },
    ],
  },
  {
    id: "gaming",
    name: "Gaming zone",
    slug: "/gaming-zone-jaipur",
    short:
      "Table tennis in the middle of the room, plus chess, carrom, UNO and board games.",
    emoji: "🏓",
    plans: [
      {
        id: "gaming-hourly",
        label: "Play by the hour",
        price: 100,
        unit: "per_person_hour",
        mode: "slot",
        claims: [CENTRE, SCREEN, ALL_DESKS],
        minHours: 1,
        maxHours: 4,
        minPersons: 1,
        maxPersons: 12,
        includes: [
          "Table tennis",
          "Chess",
          "Carrom",
          "UNO & card games",
          "Board games",
        ],
      },
      {
        id: "gaming-monthly",
        label: "Monthly player pass",
        price: 2000,
        unit: "per_person_month",
        mode: "package",
        claims: [CENTRE_SHARED],
        minPersons: 1,
        maxPersons: 6,
        includes: [
          "1 hour a day",
          "6 days a week",
          "Slots as per availability",
          "All offline games",
        ],
      },
    ],
  },
  {
    id: "studio",
    name: "Podcast & photo studio",
    slug: "/podcast-studio-jaipur",
    short:
      "The wood-slat wall becomes a lit set for podcasts, reels and photoshoots.",
    emoji: "🎙️",
    plans: [
      {
        id: "studio-space",
        label: "Studio only",
        price: 800,
        unit: "per_hour",
        mode: "slot",
        claims: [SCREEN, CENTRE, ALL_DESKS],
        minHours: 1,
        maxHours: 6,
        maxPersons: 6,
        includes: [
          "Lit set on the wood-slat wall",
          "Air-conditioned",
          "Corporate-look chairs, arranged to your setup",
          "Bring your own mic & camera",
        ],
      },
      {
        id: "studio-iphone",
        label: "Studio + iPhone kit",
        price: 1500,
        unit: "per_hour",
        mode: "slot",
        claims: [SCREEN, CENTRE, ALL_DESKS],
        minHours: 1,
        maxHours: 6,
        maxPersons: 6,
        includes: [
          "Everything in Studio only",
          "2 Hollyland wireless mics",
          "1 iPhone camera setup",
          "Raw footage handed over",
        ],
      },
      {
        id: "studio-pro",
        label: "Studio + pro camera kit",
        price: 3000,
        unit: "per_hour",
        mode: "slot",
        claims: [SCREEN, CENTRE, ALL_DESKS],
        minHours: 1,
        maxHours: 6,
        maxPersons: 6,
        includes: [
          "Everything in Studio only",
          "1 professional camera + 1 iPhone",
          "2 Hollyland wireless mics",
          "Raw footage handed over",
        ],
      },
    ],
  },
  {
    id: "meeting",
    name: "Meeting room",
    slug: "/meeting-room-jaipur",
    short:
      "The TT table becomes a conference table for 15–20, with the projector screen down.",
    emoji: "📽️",
    plans: [
      {
        id: "meeting-hourly",
        label: "By the hour",
        price: 1000,
        unit: "per_hour",
        mode: "slot",
        claims: [CENTRE, SCREEN, ALL_DESKS],
        minHours: 1,
        maxHours: 5,
        maxPersons: 20,
        includes: [
          "Drop-down projector screen",
          "TT table converts to a conference table",
          "Chairs for 15–20",
          "Wi-Fi, AC, water",
        ],
      },
      {
        id: "meeting-6h",
        label: "6-hour block",
        price: 4000,
        unit: "per_booking",
        mode: "slot",
        claims: [CENTRE, SCREEN, ALL_DESKS],
        fixedHours: 6,
        minPersons: 10,
        maxPersons: 20,
        includes: [
          "6 hours of the room",
          "For 10–20 people",
          "Projector + screen",
          "Wi-Fi, AC, water",
        ],
      },
    ],
  },
  {
    id: "movie",
    name: "Movie screening",
    slug: "/movie-screening-jaipur",
    short: "Your pick from any platform, on the big projector screen.",
    emoji: "🍿",
    plans: [
      {
        id: "movie-ticket",
        label: "Scheduled movie (per seat)",
        price: 100,
        unit: "per_person",
        mode: "slot",
        claims: [CENTRE, SCREEN, ALL_DESKS],
        fixedHours: 3,
        minPersons: 1,
        maxPersons: 20,
        open: 6,
        close: 23,
        includes: [
          "Scheduled Marvel / feature screening at TGC",
          "Big projector screen + room-filling sound",
          "Air-conditioned seating",
          "Email & calendar reminder before showtime",
        ],
        note: "Pick an upcoming movie uploaded by TGC, select seats and get an instant reminder.",
      },
      {
        id: "movie-show",
        label: "Private screening (your pick)",
        price: 200,
        unit: "per_person",
        mode: "slot",
        claims: [CENTRE, SCREEN, ALL_DESKS],
        fixedHours: 3,
        minPersons: 2,
        maxPersons: 20,
        open: 6,
        close: 23,
        groupPrice: { minPersons: 10, price: 100 },
        includes: [
          "Any movie from your streaming platform",
          "Projector + sound",
          "The whole room for your group, AC",
          "Up to 3 hours",
        ],
        note: "₹100 per person for groups of 10 or more, ₹200 per person below 10.",
      },
    ],
  },
  {
    id: "startup",
    name: "Startup incubation",
    slug: "/startup-incubation-jaipur",
    short:
      "Space + mentorship for Techeve-partnered startups to demo and build.",
    emoji: "🚀",
    plans: [
      {
        id: "startup-space",
        label: "Team space booking",
        price: 500,
        unit: "per_booking",
        mode: "slot",
        claims: [CENTRE, SCREEN, ALL_DESKS],
        fixedHours: 3,
        minPersons: 1,
        maxPersons: 15,
        includes: [
          "Space for your team to work or demo",
          "Mentorship from the Techeve network",
          "Showcase to the TGC community",
        ],
        note: "For startups collaborating with Techeve. Longer terms are discussed on a call.",
      },
    ],
  },
];

export const allPlans: Plan[] = services.flatMap((s) => s.plans);

export function findPlan(
  planId: string,
): { service: Service; plan: Plan } | null {
  for (const service of services) {
    const plan = service.plans.find((p) => p.id === planId);
    if (plan) return { service, plan };
  }
  return null;
}

export function findService(id: string): Service | undefined {
  return services.find((s) => s.id === id);
}

export function serviceIdOfPlan(planId: string): string | undefined {
  return findPlan(planId)?.service.id;
}

export function planHours(plan: Plan, hours?: number): number {
  if (plan.fixedHours) return plan.fixedHours;
  const min = plan.minHours ?? 1;
  const max = plan.maxHours ?? 8;
  return Math.min(max, Math.max(min, Math.round(hours ?? min)));
}

export function planPersons(plan: Plan, persons?: number): number {
  const min = plan.minPersons ?? 1;
  const max = plan.maxPersons ?? 20;
  return Math.min(max, Math.max(min, Math.round(persons ?? min)));
}

export function perPersonPrice(plan: Plan, persons: number): number {
  if (plan.groupPrice && persons >= plan.groupPrice.minPersons)
    return plan.groupPrice.price;
  return plan.price;
}

export interface Quote {
  hours: number;
  persons: number;
  unitPrice: number;
  lineLabel: string;
  subtotal: number;
  tax: number;
  total: number;
}

/** GST as a percentage. Set NEXT_PUBLIC_GST_PERCENT=18 if you charge GST on top. 0 = prices are final. */
export const GST_PERCENT = Number(process.env.NEXT_PUBLIC_GST_PERCENT || 0);

export function quote(
  plan: Plan,
  input: {
    hours?: number;
    persons?: number;
    months?: number;
    unitPriceOverride?: number;
  },
): Quote {
  const hours = planHours(plan, input.hours);
  const persons = planPersons(plan, input.persons);
  const months = Math.max(1, Math.min(12, Math.round(input.months ?? 1)));
  let subtotal = 0;
  let unitPrice = input.unitPriceOverride ?? plan.price;
  let lineLabel = "";
  switch (plan.unit) {
    case "per_person_hour":
      subtotal = unitPrice * persons * hours;
      lineLabel = `₹${unitPrice} × ${persons} ${persons > 1 ? "people" : "person"} × ${hours} hr`;
      break;
    case "per_hour":
      subtotal = unitPrice * hours;
      lineLabel = `₹${unitPrice} × ${hours} hr`;
      break;
    case "per_person":
      unitPrice = input.unitPriceOverride ?? perPersonPrice(plan, persons);
      subtotal = unitPrice * persons;
      lineLabel = `₹${unitPrice} × ${persons} ${persons > 1 ? "people" : "person"}`;
      break;
    case "per_booking":
      subtotal = unitPrice;
      lineLabel = `Flat ₹${unitPrice} for ${hours} hours`;
      break;
    case "per_person_month":
      subtotal = unitPrice * persons * months;
      lineLabel = `₹${unitPrice} × ${persons} ${persons > 1 ? "people" : "person"} × ${months} month${months > 1 ? "s" : ""}`;
      break;
    case "per_person_day":
      subtotal = unitPrice * persons;
      lineLabel = `₹${unitPrice} × ${persons} ${persons > 1 ? "people" : "person"} (full day)`;
      break;
  }
  const tax = Math.round((subtotal * GST_PERCENT) / 100);
  return {
    hours,
    persons,
    unitPrice,
    lineLabel,
    subtotal,
    tax,
    total: subtotal + tax,
  };
}

export function unitLabel(plan: Plan): string {
  switch (plan.unit) {
    case "per_person_hour":
      return "per person / hour";
    case "per_hour":
      return "per hour";
    case "per_person":
      return "per person";
    case "per_booking":
      return plan.fixedHours ? `for ${plan.fixedHours} hours` : "per booking";
    case "per_person_month":
      return "per person / month";
    case "per_person_day":
      return "per person / day";
  }
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Group events we take as enquiries (custom food + decor), not instant bookings. */
export const partyTypes = [
  { id: "birthday", name: "Birthday parties", emoji: "🎂" },
  { id: "kitty", name: "Kitty parties", emoji: "🫖" },
  { id: "get-together", name: "Get-togethers", emoji: "🥳" },
  { id: "meetup", name: "Small meetups", emoji: "🤝" },
  { id: "workshop", name: "Workshops & talks", emoji: "🎤" },
] as const;
