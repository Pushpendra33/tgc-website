export interface Faq {
  q: string;
  a: string;
  topic:
    | "General"
    | "Coworking"
    | "Gaming"
    | "Studio"
    | "Meeting & movies"
    | "Parties"
    | "Internships"
    | "Booking & payment";
}

export const faqs: Faq[] = [
  {
    topic: "General",
    q: "What is TGC?",
    a: "Techeve Gaming & Coworking (TGC) is Jaipur's first space that puts coworking, an offline gaming zone, a podcast studio, a projector meeting room, a kitchen and a tech community under one roof. It's run by Techeve, the Jaipur tech community for students, developers and founders.",
  },
  {
    topic: "General",
    q: "Where is TGC and what are the timings?",
    a: "TGC is in Jaipur, Rajasthan, in the basement - take the stairs down from street level. Tap 'Get directions' anywhere on the site for the Google Maps pin. Venue timings are 6 am to 11 pm, and we also take night bookings as per requirement.",
  },
  {
    topic: "General",
    q: "Is TGC one big room?",
    a: "Yes - one 400 sq ft convertible room. Fold-down desks line the east and west walls, the podcast set and drop-down projector screen are on the north wall, and the table tennis table in the middle becomes a conference table with a mat. Our booking system knows which setups share the table or the screen, so two bookings never clash.",
  },
  {
    topic: "General",
    q: "Is there a kitchen?",
    a: "Yes. The kitchen and washroom are on the west side of the room, so chai, coffee and food for coworkers, parties and meetups are handled on site.",
  },
  {
    topic: "Coworking",
    q: "How much does coworking cost in Jaipur at TGC?",
    a: "₹200 per person per hour, ₹4,000 per person per month, or ₹5,000 per person per month with chai or coffee twice a day. Weekend days are ₹500 for existing coworkers.",
  },
  {
    topic: "Coworking",
    q: "What's included with a coworking desk?",
    a: "Free high-speed Wi-Fi, AC seating, chai or coffee as needed on hourly passes, water bottles, a hot and cold water dispenser, the projector for meetings, and access to the common gaming area for breaks.",
  },
  {
    topic: "Coworking",
    q: "How many hours a day can I use a monthly desk?",
    a: "Monthly plans cover a 5-day working week with up to 7–8 hours of use per day between 6 am and 11 pm.",
  },
  {
    topic: "Gaming",
    q: "Which games can I play at TGC?",
    a: "Table tennis, chess, carrom, UNO and card games, plus a shelf of board games. Everything is offline and in-person. The TT table is also the conference table, so it isn't available while a meeting or recording is booked.",
  },
  {
    topic: "Gaming",
    q: "How much does the gaming zone cost?",
    a: "₹100 per person per hour, or ₹2,000 per person per month for one hour a day, six days a week, booked by slot availability.",
  },
  {
    topic: "Studio",
    q: "What's in the podcast and photoshoot studio?",
    a: "The wood-slat north wall with the lit Techeve sign, ring light and AC, with corporate-look chairs arranged to your setup. We keep the table tennis table quiet while you record. Studio only is ₹800/hour. With 2 Hollyland mics and an iPhone camera it's ₹1,500/hour. With a professional camera, an iPhone and 2 Hollyland mics it's ₹3,000/hour. Raw footage is handed over on both kit plans.",
  },
  {
    topic: "Meeting & movies",
    q: "How many people fit for a meeting?",
    a: "15 to 20 people around the conference table - our table tennis table under a mat - with the projector screen rolled down. It's ₹1,000 per hour, or ₹4,000 for a 6-hour block for 10–20 people.",
  },
  {
    topic: "Meeting & movies",
    q: "Can we watch a movie at TGC?",
    a: "Yes. Bring a group and pick any movie from your streaming platform. It's ₹100 per person for groups of 10 or more and ₹200 per person for smaller groups.",
  },
  {
    topic: "Parties",
    q: "Do you host birthday and kitty parties?",
    a: "We do - birthday parties, kitty parties, small get-togethers and meetups, with your preferred food arranged through our kitchen. Send an enquiry with your date and headcount and we'll call you with a quote.",
  },
  {
    topic: "Internships",
    q: "Does TGC offer internships in Jaipur?",
    a: "Yes. As part of Techeve, TGC offers paid and unpaid internships, offline in Jaipur and online, across content, design and development - including MERN stack, data science and blockchain.",
  },
  {
    topic: "Internships",
    q: "How long are the internships?",
    a: "Techeve Academy internships run as 45-day or 4-month tracks. See the Academy site for current batches and how to apply.",
  },
  {
    topic: "General",
    q: "Do you help startups?",
    a: "Startups that collaborate with Techeve get space and mentorship to build and showcase their product. A team space booking is ₹500; longer terms are discussed on a call.",
  },
  {
    topic: "Booking & payment",
    q: "How do I book a slot?",
    a: "Open the Book page, pick a space, date and time, and pay online with UPI, card or netbanking through Razorpay. You'll get a confirmation with your bill, time slot and location by email and WhatsApp.",
  },
  {
    topic: "Booking & payment",
    q: "Can I reschedule or cancel?",
    a: "Message us at least 12 hours before your slot and we'll move it to another free slot. Reply to your confirmation email or WhatsApp us with your booking ID.",
  },
];
