export type ModeId = "work" | "play" | "meet" | "movie" | "record";

export interface RoomMode {
  id: ModeId;
  label: string;
  emoji: string;
  title: string;
  blurb: string;
  price: string;
  href: string;
  book: string;
  /** Camera when this mode is in focus: position + look-at, in room units (1 ≈ 1 m). */
  cam: { pos: [number, number, number]; look: [number, number, number] };
}

export const modes: RoomMode[] = [
  {
    id: "work",
    label: "Work",
    emoji: "💻",
    title: "Coworking",
    blurb: "Fold-down desks drop from the east wall under the AC, with one more by the kitchen on the west. Wi-Fi, chai and the TT table for breaks.",
    price: "From ₹200 / hr",
    href: "/coworking-space-jaipur",
    book: "/book?plan=cowork-hourly",
    cam: { pos: [-2.3, 3.5, 2.6], look: [3.0, 0.45, -0.4] },
  },
  {
    id: "play",
    label: "Play",
    emoji: "🏓",
    title: "Game time",
    blurb: "The table tennis table in the middle of the room is open. Chess, carrom and UNO come off the shelf.",
    price: "₹100 / person / hr",
    href: "/gaming-zone-jaipur",
    book: "/book?plan=gaming-hourly",
    cam: { pos: [-2.6, 3.3, 4.2], look: [0.2, 0.35, 0] },
  },
  {
    id: "meet",
    label: "Meet",
    emoji: "📽️",
    title: "Conference mode",
    blurb: "A mat goes over the TT table, chairs pull in and the projector screen rolls down on the north wall. Seats 15–20.",
    price: "₹1,000 / hr",
    href: "/meeting-room-jaipur",
    book: "/book?plan=meeting-hourly",
    cam: { pos: [0.6, 4.2, 5.4], look: [0.2, 0.75, -1.4] },
  },
  {
    id: "movie",
    label: "Movie",
    emoji: "🍿",
    title: "Movie night",
    blurb: "Lights down, screen down, chairs turned to the north wall. The whole room is yours.",
    price: "From ₹100 / person",
    href: "/movie-screening-jaipur",
    book: "/book?plan=movie-show",
    cam: { pos: [0.3, 2.5, 4.4], look: [0.3, 1.6, -2.6] },
  },
  {
    id: "record",
    label: "Record",
    emoji: "🎙️",
    title: "Podcast set",
    blurb: "Screen rolls up and the wood-slat wall with the lit Techeve sign becomes your backdrop. Ring light and Hollyland mics on.",
    price: "From ₹800 / hr",
    href: "/podcast-studio-jaipur",
    book: "/book?plan=studio-iphone",
    cam: { pos: [-1.0, 2.7, 3.2], look: [-1.7, 0.8, -2.2] },
  },
];

export const OVERVIEW = { pos: [-2.4, 7.0, 8.4] as [number, number, number], look: [0.3, 0.5, -0.5] as [number, number, number] };
