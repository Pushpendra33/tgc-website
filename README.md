# TGC - Techeve Gaming & Coworking (tgc.techeve.in)

Next.js 16 (App Router, TypeScript, Tailwind v4) site for TGC Jaipur with:

- **Interactive 3D of the real room** — the home page has a model of TGC's single 400 sq ft basement room laid out as it really is (wood-slat north wall with podcast set and drop-down screen, fold-down desks + AC on the east, kitchen/washroom + one desk on the west, stairs on the south, TT table in the middle, projector in the ceiling). Visitors switch between **Work / Play / Meet / Movie / Record** and watch the room convert: desks fold, the mat covers the TT table, chairs roll in, the screen drops, lights dim, the ring light comes on. Plus floating game pieces on the gaming page and a playable table-tennis mini game. Built with React Three Fiber, no external 3D files.
- **A page for every space** with keyword-rich URLs, so each one can rank on its own.
- **Online booking** with live slot availability, Razorpay payments, and confirmations by email (with bill + calendar invite), WhatsApp and SMS.
- **Enquiry forms** for parties, internships, incubation and events, sent to your inbox.
- **/admin** dashboard to see bookings, enquiries and notification status, and to export CSV.
- **SEO**: per-page metadata, LocalBusiness / Service / FAQ / Breadcrumb JSON-LD, sitemap, robots, dynamic OG images.

---

## 1. Fill in the venue details first

Open **`src/lib/site.ts`** and fill:

| Field                                      | Why it matters                                                                  |
| ------------------------------------------ | ------------------------------------------------------------------------------- |
| `phone`, `whatsapp`                        | Call / WhatsApp buttons, Google rich results                                    |
| `address.street`, `locality`, `postalCode` | **Critical for local SEO.** It must match your Google Business Profile exactly. |
| `geo.lat`, `geo.lng`                       | Exact pin from Google Maps (right-click the pin → copy coordinates)             |
| `mapsEmbedUrl`                             | Google Maps → Share → Embed a map → copy the `src` URL                          |
| `social.youtube`                           | If you have one                                                                 |

Empty fields are hidden automatically. Nothing shows as a placeholder.

**Prices, capacities and hours** are all in **`src/lib/services.ts`**. The booking API reads the same file, so the website and the payment always agree.

### How bookings avoid clashing in one room

Every plan "claims" the parts of the room it uses (`claims` in `services.ts`):

| Setup                        | Fold-down desks   | Centre (TT) table  | North wall (screen + podcast set) |
| ---------------------------- | ----------------- | ------------------ | --------------------------------- |
| Coworking (hourly / weekend) | shared seats (10) | —                  | —                                 |
| Gaming                       | —                 | shared players (8) | —                                 |
| Podcast / photo studio       | —                 | whole (kept quiet) | whole                             |
| Meeting / 6-hour block       | —                 | whole (mat on)     | whole (screen down)               |
| Startup team space           | —                 | whole              | whole                             |
| Movie screening              | whole             | whole              | whole                             |

So a meeting blocks table tennis and the studio for those hours, a movie takes the whole room, and coworking can run alongside games. Change any row by editing that plan's `claims`, and the seat counts in `RESOURCE_CAPACITY`. Monthly plans aren't slot-checked (you assign their desks).

## 2. Run locally

```bash
npm install
cp .env.example .env.local
# for a quick click-through without Razorpay or MongoDB, put these in .env.local:
#   BOOKING_DEMO_MODE=true
#   ALLOW_MEMORY_DB=true
#   ADMIN_PASSWORD=test123
npm run dev
```

Open http://localhost:3000. Demo mode confirms bookings without payment. **Never set `BOOKING_DEMO_MODE` or `ALLOW_MEMORY_DB` on Vercel.**

## 3. Deploy on Vercel (separate project)

1. Push this folder to a new GitHub repo, e.g. `techeve/tgc-website`.
2. Vercel → **Add New → Project** → import the repo. The framework is detected as Next.js; keep the defaults.
3. **Settings → Environment Variables**: add everything from `.env.example` (see section 4).
4. Deploy.

### Domain: use `tgc.techeve.in` (recommended)

Use a **subdomain**, not `techeve.in/tgc`:

- It maps straight onto this separate Vercel project. A `/tgc` sub-path would need rewrites (multi-zones) inside the main techeve.in project, and every TGC change would touch that project.
- Search Console gets its own property and sitemap, so you can track TGC rankings separately.
- You can paste it as the website on the **TGC Google Business Profile**, which is the biggest local-ranking signal.
- Authority still flows between the two sites because techeve.in links to tgc.techeve.in and back (already in the nav/footer).

**Setup:** Vercel project → Settings → Domains → add `tgc.techeve.in`. At your DNS provider, add:

```
Type: CNAME   Name: tgc   Value: cname.vercel-dns.com
```

Then set `NEXT_PUBLIC_SITE_URL=https://tgc.techeve.in` and redeploy.

## 4. Services to connect

### MongoDB (bookings + enquiries)

MongoDB Atlas free tier → create a cluster → Database Access (user) → Network Access → allow `0.0.0.0/0` (Vercel IPs change) → copy the connection string into `MONGODB_URI`.

### Razorpay

1. Dashboard → Account & Settings → **API Keys** → generate → `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`. Use `rzp_test_` keys first, then switch to live keys once KYC is done.
2. Dashboard → **Webhooks** → add `https://tgc.techeve.in/api/razorpay/webhook`, events `payment.captured`, `order.paid`, `payment.failed`. Use a long random secret and put the same value in `RAZORPAY_WEBHOOK_SECRET`. The webhook confirms bookings even if a guest closes the tab right after paying.
3. Test card: `4111 1111 1111 1111`, any future expiry, any CVV. Test UPI: `success@razorpay`.

### Email (booking bill, calendar invite, admin copy)

With Gmail: turn on 2-step verification → Google Account → Security → **App passwords** → create one → put it in `SMTP_PASS`. Set `ADMIN_EMAIL` to receive a copy of every booking and enquiry. For higher volume later, any SMTP provider works (Zoho, Brevo, Amazon SES).

### WhatsApp confirmation (Meta WhatsApp Cloud API)

1. business.facebook.com → WhatsApp → API setup → add your business number → copy the **Phone number ID** and a **permanent access token** (System User).
2. Create a **Utility** message template named `tgc_booking_confirmed`, language English, with this body (7 variables, in order):

```
Hi {{1}}, your TGC booking {{2}} is confirmed ✅
{{3}}
🗓 {{4}}
💳 Paid: {{5}}
📍 {{6}}
Receipt: {{7}}
See you at Techeve Gaming & Coworking!
```

3. Once it's approved, fill `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE`.

### SMS (optional, MSG91)

Indian SMS needs a DLT-registered template. Create a Flow in MSG91 with variables `##id## ##service## ##when## ##amount##`, then set `MSG91_AUTH_KEY` and `MSG91_TEMPLATE_ID`.

Each channel switches itself on when its keys exist. `/admin` shows, per booking, which channels succeeded (hover a red one to see the error).

## 5. SEO launch checklist

1. **Google Search Console** → Add property → URL prefix `https://tgc.techeve.in` → HTML tag method → put the `content` value in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` → redeploy → Verify → submit `https://tgc.techeve.in/sitemap.xml`.
2. **Google Business Profile (TGC)**: set the website to `https://tgc.techeve.in`. Add categories _Coworking space_ (primary), _Game store/Amusement center_, _Recording studio_, _Event venue_, _Meeting room_. Use the same name, address and phone as `site.ts`. Keep uploading new photos weekly.
3. Link **from techeve.in** to tgc.techeve.in (nav or footer: "TGC — Gaming & Coworking") and from the Academy pages to `/internships-jaipur`.
4. Ask happy coworkers and party guests for Google reviews that mention what they used ("coworking", "table tennis", "internship"). Reviews are the strongest local signal.
5. Validate structured data at https://search.google.com/test/rich-results.

### Keywords already targeted (page → focus phrases)

| Page                         | Primary keywords                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `/`                          | gaming and coworking space in Jaipur, first gaming coworking space Jaipur, best community in Jaipur              |
| `/coworking-space-jaipur`    | best affordable coworking space in Jaipur, hourly coworking Jaipur, shared office space Jaipur, day pass         |
| `/gaming-zone-jaipur`        | best gaming place in Jaipur, table tennis in Jaipur, board game cafe Jaipur, things to do in Jaipur with friends |
| `/internships-jaipur`        | best internship place in Jaipur, paid internship Jaipur, MERN / data science / blockchain internship Jaipur      |
| `/podcast-studio-jaipur`     | podcast studio in Jaipur, photoshoot studio Jaipur, studio for reels, YouTube studio                             |
| `/meeting-room-jaipur`       | meeting room in Jaipur, conference room on rent, training room                                                   |
| `/movie-screening-jaipur`    | private movie screening Jaipur, private theatre Jaipur                                                           |
| `/party-venue-jaipur`        | birthday party venue Jaipur, kitty party venue Jaipur, get together place Jaipur                                 |
| `/startup-incubation-jaipur` | startup incubation Jaipur, startup mentorship Jaipur                                                             |
| `/events-workshops-jaipur`   | tech events in Jaipur, hackathon in Jaipur, developer community Jaipur                                           |

## 6. Editing guide (for Antigravity or anyone)

| Want to change…                        | Edit                                                                                                                                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Prices, plans, capacity, opening hours | `src/lib/services.ts`                                                                                                                                                                          |
| Address, phone, links                  | `src/lib/site.ts`                                                                                                                                                                              |
| FAQs                                   | `src/content/faqs.ts` (also feeds FAQ rich results)                                                                                                                                            |
| Internship tracks                      | `src/content/internships.ts`                                                                                                                                                                   |
| Event formats                          | `src/content/events.ts`                                                                                                                                                                        |
| Photos                                 | Drop `.webp`/`.jpg` into `public/images/`, register them in `src/lib/images.ts` (alt text = image SEO)                                                                                         |
| Colors / fonts                         | `src/app/globals.css` (`@theme` block — cyan `#24d2f8` and deep blue `#2478d8` come from the logo)                                                                                             |
| Logo                                   | `public/brand/` — `*-light.png` for dark backgrounds, `*-dark.png` for white; `wordmark` = no decorations (header, receipts, email), `full` = with brackets (footer, schema, projector screen) |
| 3D room layout & setups                | `src/components/three/VenueScene.tsx`, `venue-modes.ts` (text, prices, camera per setup)                                                                                                       |
| Email bill design                      | `src/lib/notify/templates.ts`                                                                                                                                                                  |

**Photos to shoot next**: the podcast studio (that page uses an illustration for now), the kitchen, the board-game shelf, and an empty, well-lit wide shot of the coworking floor for the hero.

## Project map

```
src/
  app/                      pages (one folder per URL) + api/ routes
    api/bookings            create booking + Razorpay order
    api/bookings/verify     verify payment signature, confirm, notify
    api/razorpay/webhook    server-side confirmation backup
    api/slots               live availability
    api/enquiry             party / internship / contact forms
    api/admin/bookings      dashboard data (ADMIN_PASSWORD)
    api/og                  dynamic social share images
  components/three/         3D room, game pieces, rally game
  components/booking/       booking widget, enquiry form
  lib/services.ts           catalog + pricing (single source of truth)
  lib/booking.ts            slot availability
  lib/notify/               email / WhatsApp / SMS manager + templates
  lib/schema.ts, seo.ts     structured data + metadata helpers
```
