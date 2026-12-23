import type { Booking, Enquiry } from "../db";
import { fullAddress, site, whatsappLink } from "../site";
import { formatDate, formatRange } from "../time";
import { inr } from "../services";

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export function whenText(b: Booking): string {
  if (b.mode === "package") return `Starts ${formatDate(b.date)}`;
  return `${formatDate(b.date)}, ${formatRange(b.startHour!, b.hours)}`;
}

export function receiptUrl(b: Booking): string {
  return `${site.url}/booking/${b.id}?t=${b.accessToken}`;
}

export function locationText(): string {
  return fullAddress() || `${site.address.city}, ${site.address.region}`;
}

function emailShell(accent: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f2f3f5;font-family:Arial,Helvetica,sans-serif;color:#17181b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden">
<tr><td style="background:#17181b;padding:22px 28px;border-bottom:4px solid ${accent}">
  <img src="${site.url}/brand/tgc-logo-wordmark-light.png" width="200" height="43" alt="Techeve Gaming and Co-working" style="display:block;border:0;width:200px;height:auto" />
  <div style="font-size:13px;color:#b9bcc4;margin-top:8px">${esc(site.name)} · Jaipur</div>
</td></tr>
<tr><td style="padding:28px">${body}</td></tr>
<tr><td style="background:#f7f7f8;padding:16px 28px;font-size:12px;color:#888">A <a href="${site.links.techeve}" style="color:#888">Techeve</a> space · <a href="${site.url}" style="color:#888">${site.url.replace("https://", "")}</a></td></tr>
</table></td></tr></table></body></html>`;
}

function supportLinksHtml(): string {
  const wa = whatsappLink("Hi TGC! I need help with my booking.");
  return [
    `<a href="${site.mapsUrl}" style="color:#1596bb">Open in Google Maps</a>`,
    site.phone
      ? `Call us: <a href="tel:${site.phone}" style="color:#1596bb">${esc(site.phone)}</a>`
      : "",
    wa ? `<a href="${wa}" style="color:#1596bb">Message on WhatsApp</a>` : "",
  ]
    .filter(Boolean)
    .join("<br/>");
}

function detailTableHtml(rows: [string, string][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse">
  ${rows.map(([k, v]) => `<tr><td style="padding:8px 0;color:#777;width:38%;border-bottom:1px solid #eee">${esc(k)}</td><td style="padding:8px 0;font-weight:600;border-bottom:1px solid #eee">${esc(v)}</td></tr>`).join("")}
  </table>`;
}

export function googleCalendarUrl(b: Booking): string | null {
  if (b.mode !== "slot" || b.startHour == null) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  const toUtc = (h: number) => {
    const [y, m, d] = b.date.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, h, 0) - 330 * 60000);
    return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00Z`;
  };
  const title = b.movieTitle
    ? `🎬 ${b.movieTitle} at TGC Jaipur`
    : `${b.serviceName} at TGC Jaipur (${b.id})`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${toUtc(b.startHour)}/${toUtc(b.startHour + b.hours)}`,
    location: locationText(),
    details: `${b.planLabel} · ${b.persons} seat(s)/guest(s) · Booking ${b.id}\nReceipt: ${receiptUrl(b)}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function bookingEmail(b: Booking) {
  const subject = b.movieTitle
    ? `🎬 Ticket confirmed · ${b.movieTitle} · ${b.id}`
    : `Booking confirmed · ${b.serviceName} · ${b.id}`;
  const calUrl = googleCalendarUrl(b);
  const rows: [string, string][] = [
    ["Booking ID", b.id],
    ...(b.movieTitle ? [["Movie", b.movieTitle] as [string, string]] : []),
    ["Space", `${b.serviceName} - ${b.planLabel}`],
    ["When", whenText(b)],
    [
      b.mode === "package" ? "Members" : b.movieTitle ? "Seats" : "Guests",
      String(b.persons),
    ],
    ["Name", b.customer.name],
    ["Phone", b.customer.phone],
  ];
  const billRows: [string, string][] = [[b.lineLabel, inr(b.subtotal)]];
  if (b.discount && b.discount > 0) {
    billRows.push([
      `Discount${b.couponCode ? ` (${b.couponCode})` : ""}`,
      `-${inr(b.discount)}`,
    ]);
  }
  if (b.tax > 0) billRows.push(["GST", inr(b.tax)]);

  const html = emailShell(
    "#ffb85c",
    `<h1 style="margin:0 0 6px;font-size:22px">You're booked, ${esc(b.customer.name.split(" ")[0])} 🎉</h1>
  <p style="margin:0 0 20px;color:#555;font-size:15px">Your payment went through and your slot is locked in. Show this email (or the booking ID) at the front desk.</p>
  ${detailTableHtml(rows)}
  <h2 style="font-size:16px;margin:26px 0 8px">Bill</h2>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse;background:#fafafa;border-radius:8px">
  ${billRows.map(([k, v]) => `<tr><td style="padding:10px 12px">${esc(k)}</td><td align="right" style="padding:10px 12px">${v}</td></tr>`).join("")}
  <tr><td style="padding:12px;font-weight:700;border-top:2px solid #17181b">Total paid</td><td align="right" style="padding:12px;font-weight:700;border-top:2px solid #17181b">${inr(b.amount)}</td></tr>
  </table>
  <p style="font-size:12px;color:#888;margin:8px 0 0">${b.amount === 0 ? `100% waived via coupon ${esc(b.couponCode || "-")}` : `Payment ID: ${esc(b.razorpay?.paymentId || "-")} · Paid via Razorpay`}</p>
  <h2 style="font-size:16px;margin:26px 0 8px">Getting here</h2>
  <p style="margin:0;font-size:14px;line-height:1.6">${esc(locationText())}<br/>${supportLinksHtml()}</p>
  <p style="margin:24px 0 0"><a href="${receiptUrl(b)}" style="display:inline-block;background:#24d2f8;color:#1c1d21;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700">View or download receipt</a>${calUrl ? `<a href="${calUrl}" style="display:inline-block;margin-left:10px;background:#17181b;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:600">Add to Google Calendar</a>` : ""}</p>
  <p style="font-size:12px;color:#888;margin:24px 0 0;line-height:1.6">Need to reschedule? Reply to this email or message us at least 12 hours before your slot. Calendar invite (with 2-hour reminder) attached.</p>`,
  );

  const text = `Booking confirmed - ${b.id}
${b.serviceName} (${b.planLabel})
${whenText(b)}
Guests: ${b.persons}
Total paid: ${inr(b.amount)} (${b.amount === 0 ? `100% waived via coupon ${b.couponCode || ""}` : `Razorpay ${b.razorpay?.paymentId || ""}`})
Location: ${locationText()} - ${site.mapsUrl}
Receipt: ${receiptUrl(b)}`;
  return { subject, html, text };
}

export function bookingFailedEmail(b: Booking, reason?: string) {
  const subject = `Payment failed · ${b.serviceName} · ${b.id}`;
  const retryUrl = `${site.url}/book?plan=${encodeURIComponent(b.planId)}`;
  const rows: [string, string][] = [
    ["Booking ID", b.id],
    ["Space", `${b.serviceName} - ${b.planLabel}`],
    ["Attempted slot", whenText(b)],
    ["Amount", inr(b.amount)],
    ...(reason ? [["Reason", reason] as [string, string]] : []),
  ];

  const html = emailShell(
    "#e05252",
    `<h1 style="margin:0 0 6px;font-size:22px">Payment didn't go through</h1>
  <p style="margin:0 0 20px;color:#555;font-size:15px">Hi ${esc(b.customer.name.split(" ")[0])}, your payment for this booking was not completed, so the slot has not been reserved.</p>
  ${detailTableHtml(rows)}
  <p style="margin:18px 0 0;font-size:14px;color:#555;line-height:1.6">If any amount was debited from your bank or UPI account, Razorpay automatically refunds it within 5–7 working days.</p>
  <p style="margin:24px 0 0"><a href="${retryUrl}" style="display:inline-block;background:#24d2f8;color:#1c1d21;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700">Try booking again</a></p>
  <h2 style="font-size:16px;margin:26px 0 8px">Need help?</h2>
  <p style="margin:0;font-size:14px;line-height:1.6">${supportLinksHtml()}</p>`,
  );

  const text = `Payment failed - ${b.id}
${b.serviceName} (${b.planLabel})
Attempted slot: ${whenText(b)}
Amount: ${inr(b.amount)}
${reason ? `Reason: ${reason}\n` : ""}Your slot was not reserved. If any money was debited, Razorpay refunds it automatically in 5–7 working days.
Try again: ${retryUrl}`;
  return { subject, html, text };
}

export function adminFailedBookingEmail(b: Booking, reason?: string) {
  return {
    subject: `🔴 Payment failed ${b.id} · ${b.serviceName} · ${inr(b.amount)}`,
    text: `Payment failed
ID: ${b.id}
${b.serviceName} - ${b.planLabel}
${whenText(b)}
Guests: ${b.persons}
Customer: ${b.customer.name} | ${b.customer.phone} | ${b.customer.email}
Amount: ${inr(b.amount)}
Reason: ${reason || "Payment failed or cancelled"}`,
  };
}

export function bookingCancelledEmail(b: Booking, reason?: string) {
  const subject = `Booking cancelled · ${b.serviceName} · ${b.id}`;
  const retryUrl = `${site.url}/book?plan=${encodeURIComponent(b.planId)}`;
  const rows: [string, string][] = [
    ["Booking ID", b.id],
    ...(b.movieTitle ? [["Movie", b.movieTitle] as [string, string]] : []),
    ["Space", `${b.serviceName} - ${b.planLabel}`],
    ["Slot", whenText(b)],
    [b.movieTitle ? "Seats" : "Guests", String(b.persons)],
    ...(reason ? [["Reason", reason] as [string, string]] : []),
  ];
  const paidNote =
    b.amount > 0 && b.razorpay?.paymentId
      ? `Your payment (${inr(b.amount)}, ref ${b.razorpay.paymentId}) will be refunded to your original payment method within 5–7 working days.`
      : "No payment was captured for this booking.";

  const html = emailShell(
    "#e05252",
    `<h1 style="margin:0 0 6px;font-size:22px">Your booking has been cancelled</h1>
  <p style="margin:0 0 20px;color:#555;font-size:15px">Hi ${esc(b.customer.name.split(" ")[0])}, we had to cancel this booking and have released the slot.</p>
  ${detailTableHtml(rows)}
  <p style="margin:18px 0 0;font-size:14px;color:#555;line-height:1.6">${esc(paidNote)}</p>
  <p style="margin:24px 0 0"><a href="${retryUrl}" style="display:inline-block;background:#24d2f8;color:#1c1d21;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700">Book another slot</a></p>
  <h2 style="font-size:16px;margin:26px 0 8px">Need help?</h2>
  <p style="margin:0;font-size:14px;line-height:1.6">${supportLinksHtml()}</p>`,
  );

  const text = `Booking cancelled - ${b.id}
${b.serviceName} (${b.planLabel})
Slot: ${whenText(b)}
${reason ? `Reason: ${reason}\n` : ""}${paidNote}
Book another slot: ${retryUrl}`;
  return { subject, html, text };
}

export function adminCancelledBookingEmail(b: Booking, reason?: string) {
  return {
    subject: `🟠 Booking cancelled ${b.id} · ${b.serviceName} · ${inr(b.amount)}`,
    text: `Booking cancelled from Admin panel
ID: ${b.id}
${b.serviceName} - ${b.planLabel}
${whenText(b)}
Customer: ${b.customer.name} | ${b.customer.phone} | ${b.customer.email}
Amount: ${inr(b.amount)} | Payment ID: ${b.razorpay?.paymentId || "-"}
Reason: ${reason || "Cancelled by admin"}`,
  };
}

export function bookingReminderEmail(b: Booking) {
  const what = b.movieTitle ? `🎬 ${b.movieTitle}` : b.serviceName;
  const subject = `Reminder: ${what} today at TGC · ${b.id}`;
  const calUrl = googleCalendarUrl(b);
  const rows: [string, string][] = [
    ["Booking ID", b.id],
    ...(b.movieTitle ? [["Movie", b.movieTitle] as [string, string]] : []),
    ["Space", `${b.serviceName} - ${b.planLabel}`],
    ["Showtime / Slot", whenText(b)],
    [b.movieTitle ? "Seats" : "Guests", String(b.persons)],
  ];
  const html = emailShell(
    "#24d2f8",
    `<h1 style="margin:0 0 6px;font-size:22px">See you today, ${esc(b.customer.name.split(" ")[0])}!</h1>
  <p style="margin:0 0 20px;color:#555;font-size:15px">Friendly reminder for your upcoming ${b.movieTitle ? "movie screening" : "slot"} at ${esc(site.name)}. Please arrive 10–15 minutes early.</p>
  ${detailTableHtml(rows)}
  <h2 style="font-size:16px;margin:26px 0 8px">Getting here</h2>
  <p style="margin:0;font-size:14px;line-height:1.6">${esc(locationText())}<br/>${supportLinksHtml()}</p>
  <p style="margin:24px 0 0"><a href="${receiptUrl(b)}" style="display:inline-block;background:#24d2f8;color:#1c1d21;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700">Open pass &amp; receipt</a>${calUrl ? `<a href="${calUrl}" style="display:inline-block;margin-left:10px;background:#17181b;color:#ffffff;text-decoration:none;padding:12px 18px;border-radius:8px;font-weight:600">Google Calendar</a>` : ""}</p>`,
  );
  const text = `Reminder: ${what} today at TGC (${b.id})
${whenText(b)} · ${b.persons} seat(s)/guest(s)
Location: ${locationText()} - ${site.mapsUrl}
Pass: ${receiptUrl(b)}`;
  return { subject, html, text };
}

export function adminBookingEmail(b: Booking) {
  return {
    subject: `🟢 New booking ${b.id} · ${b.serviceName} · ${inr(b.amount)}`,
    text: `New paid booking
ID: ${b.id}
${b.serviceName} - ${b.planLabel}
${whenText(b)}
Guests: ${b.persons}
Customer: ${b.customer.name} | ${b.customer.phone} | ${b.customer.email}
Org: ${b.customer.organisation || "-"}
Notes: ${b.customer.notes || "-"}
Amount: ${inr(b.amount)}${b.couponCode && b.discount ? ` (after ${b.couponCode}: -${inr(b.discount)})` : ""} | Razorpay: ${b.razorpay?.paymentId}
Receipt: ${receiptUrl(b)}`,
  };
}

export function adminEnquiryEmail(e: Enquiry) {
  return {
    subject: `📩 New ${e.kind} enquiry from ${e.name}`,
    text: `Kind: ${e.kind}
Name: ${e.name}
Phone: ${e.phone}
Email: ${e.email}
Date: ${e.date || "-"}
Guests: ${e.guests ?? "-"}
${Object.entries(e.meta || {})
  .map(([k, v]) => `${k}: ${v}`)
  .join("\n")}
Message:
${e.message || "-"}`,
  };
}

export function enquiryAckEmail(e: Enquiry) {
  return {
    subject: `We got your ${e.kind} enquiry · TGC Jaipur`,
    text: `Hi ${e.name.split(" ")[0]},

Thanks for reaching out to Techeve Gaming & Coworking. We've received your ${e.kind} enquiry and will call you on ${e.phone} within one working day.

${site.url}
- Team TGC`,
  };
}

/** Plain text used by SMS + WhatsApp fallback. Keep under ~300 chars. */
export function shortMessage(b: Booking): string {
  return `TGC booking ${b.id} confirmed: ${b.serviceName}, ${whenText(b)}, ${b.persons} guest(s), paid ${inr(b.amount)}. ${site.mapsUrl}`;
}

/** iCalendar invite for slot bookings. */
export function ics(b: Booking): string | null {
  if (b.mode !== "slot" || b.startHour == null) return null;
  const ymd = b.date.replace(/-/g, "");
  const pad = (n: number) => String(n).padStart(2, "0");
  // IST = UTC+5:30, convert to UTC for portability
  const toUtc = (h: number) => {
    const [y, m, d] = b.date.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d, h, 0) - 330 * 60000);
    return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00Z`;
  };
  const summary = b.movieTitle
    ? `🎬 ${b.movieTitle} at TGC (${b.id})`
    : `${b.serviceName} at TGC (${b.id})`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Techeve//TGC//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.id}@tgc.techeve.in`,
    `DTSTAMP:${ymd}T000000Z`,
    `DTSTART:${toUtc(b.startHour)}`,
    `DTEND:${toUtc(b.startHour + b.hours)}`,
    `SUMMARY:${summary}`,
    `LOCATION:${locationText().replace(/,/g, "\\,")}`,
    `DESCRIPTION:${b.planLabel} · ${b.persons} guest(s) · ${receiptUrl(b)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${summary}`,
    "TRIGGER:-PT2H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
