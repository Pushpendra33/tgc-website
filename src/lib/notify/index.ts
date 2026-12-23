import "server-only";
import nodemailer from "nodemailer";
import { repo, type Booking, type Enquiry, type NotificationLog } from "../db";
import { inr } from "../services";
import {
  adminBookingEmail,
  adminCancelledBookingEmail,
  adminEnquiryEmail,
  adminFailedBookingEmail,
  bookingCancelledEmail,
  bookingEmail,
  bookingFailedEmail,
  bookingReminderEmail,
  enquiryAckEmail,
  ics,
  locationText,
  receiptUrl,
  shortMessage,
  whenText,
} from "./templates";

/**
 * Notification manager. Each channel switches on when its env vars exist:
 *  - Email     → SMTP_HOST / SMTP_USER / SMTP_PASS (Gmail app password works)
 *  - WhatsApp  → WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID (+ WHATSAPP_TEMPLATE)
 *  - SMS       → MSG91_AUTH_KEY / MSG91_TEMPLATE_ID (DLT-approved flow)
 * Every attempt is logged on the booking so you can see what reached the guest.
 */

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;
function mailer() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 465);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

const from = () =>
  process.env.MAIL_FROM || `TGC Jaipur <${process.env.SMTP_USER}>`;

async function sendEmail(opts: {
  to: string;
  subject: string;
  html?: string;
  text: string;
  ics?: string | null;
  replyTo?: string;
}) {
  const t = mailer();
  if (!t) throw new Error("SMTP not configured");
  await t.sendMail({
    from: from(),
    to: opts.to,
    replyTo: opts.replyTo,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    attachments: opts.ics
      ? [
          {
            filename: "tgc-booking.ics",
            content: opts.ics,
            contentType: "text/calendar",
          },
        ]
      : undefined,
  });
}

/** Normalise an Indian mobile to 91XXXXXXXXXX. */
export function e164India(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length === 11 && digits.startsWith("0"))
    return `91${digits.slice(1)}`;
  return digits;
}

async function sendWhatsApp(b: Booking) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) throw new Error("WhatsApp not configured");
  const template = process.env.WHATSAPP_TEMPLATE; // e.g. "tgc_booking_confirmed"
  const to = e164India(b.customer.phone);
  // Business-initiated messages must use an approved template. Body variables, in order:
  // {{1}} name, {{2}} booking id, {{3}} service, {{4}} date & time, {{5}} amount, {{6}} location, {{7}} receipt link
  const body = template
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [
            {
              type: "body",
              parameters: [
                b.customer.name.split(" ")[0],
                b.id,
                `${b.serviceName} (${b.planLabel})`,
                whenText(b),
                inr(b.amount),
                locationText(),
                receiptUrl(b),
              ].map((text) => ({ type: "text", text })),
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: shortMessage(b) },
      };

  const res = await fetch(
    `https://graph.facebook.com/v21.0/${phoneId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
  );
  if (!res.ok)
    throw new Error(
      `WhatsApp ${res.status}: ${(await res.text()).slice(0, 200)}`,
    );
}

async function sendSms(b: Booking) {
  const key = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;
  if (!key || !templateId) throw new Error("SMS not configured");
  // MSG91 Flow API. Create a DLT-approved template with variables ##id## ##service## ##when## ##amount##.
  const res = await fetch("https://control.msg91.com/api/v5/flow", {
    method: "POST",
    headers: {
      authkey: key,
      "Content-Type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      template_id: templateId,
      short_url: "0",
      recipients: [
        {
          mobiles: e164India(b.customer.phone),
          id: b.id,
          service: b.serviceName,
          when: whenText(b),
          amount: inr(b.amount),
        },
      ],
    }),
  });
  if (!res.ok)
    throw new Error(`MSG91 ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

async function attempt(
  bookingId: string,
  channel: NotificationLog["channel"],
  fn: () => Promise<void>,
) {
  const log: NotificationLog = {
    channel,
    ok: true,
    at: new Date().toISOString(),
  };
  try {
    await fn();
  } catch (err) {
    log.ok = false;
    log.detail = err instanceof Error ? err.message : String(err);
  }
  if (log.detail?.endsWith("not configured")) return log; // channel switched off - don't clutter the log
  await repo()
    .pushNotification(bookingId, log)
    .catch(() => undefined);
  return log;
}

/** Fire every configured channel for a confirmed booking. Never throws. */
export async function notifyBookingConfirmed(b: Booking) {
  const mail = bookingEmail(b);
  const admin = adminBookingEmail(b);
  return Promise.all([
    attempt(b.id, "email", () =>
      sendEmail({
        to: b.customer.email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        ics: ics(b),
        replyTo: process.env.ADMIN_EMAIL,
      }),
    ),
    attempt(b.id, "whatsapp", () => sendWhatsApp(b)),
    attempt(b.id, "sms", () => sendSms(b)),
    process.env.ADMIN_EMAIL
      ? attempt(b.id, "admin-email", () =>
          sendEmail({
            to: process.env.ADMIN_EMAIL!,
            subject: admin.subject,
            text: admin.text,
            replyTo: b.customer.email,
          }),
        )
      : Promise.resolve(null),
  ]);
}

export async function notifyBookingFailed(b: Booking, reason?: string) {
  const mail = bookingFailedEmail(b, reason);
  const admin = adminFailedBookingEmail(b, reason);
  return Promise.all([
    attempt(b.id, "email", () =>
      sendEmail({
        to: b.customer.email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        replyTo: process.env.ADMIN_EMAIL,
      }),
    ),
    process.env.ADMIN_EMAIL
      ? attempt(b.id, "admin-email", () =>
          sendEmail({
            to: process.env.ADMIN_EMAIL!,
            subject: admin.subject,
            text: admin.text,
            replyTo: b.customer.email,
          }),
        )
      : Promise.resolve(null),
  ]);
}

export async function notifyBookingCancelled(b: Booking, reason?: string) {
  const mail = bookingCancelledEmail(b, reason);
  const admin = adminCancelledBookingEmail(b, reason);
  return Promise.all([
    attempt(b.id, "email", () =>
      sendEmail({
        to: b.customer.email,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        replyTo: process.env.ADMIN_EMAIL,
      }),
    ),
    process.env.ADMIN_EMAIL
      ? attempt(b.id, "admin-email", () =>
          sendEmail({
            to: process.env.ADMIN_EMAIL!,
            subject: admin.subject,
            text: admin.text,
            replyTo: b.customer.email,
          }),
        )
      : Promise.resolve(null),
  ]);
}

export async function notifyBookingReminder(b: Booking): Promise<boolean> {
  const mail = bookingReminderEmail(b);
  const log = await attempt(b.id, "email", () =>
    sendEmail({
      to: b.customer.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      ics: ics(b),
      replyTo: process.env.ADMIN_EMAIL,
    }),
  );
  if (log.ok) {
    await repo().updateBooking(b.id, { reminderSentAt: new Date().toISOString() }).catch(() => undefined);
  }
  return log.ok;
}

export async function sendRemindersForDate(date: string): Promise<{ total: number; sent: number }> {
  const due = await repo().bookingsForReminderDate(date);
  let sent = 0;
  for (const b of due) {
    if (await notifyBookingReminder(b)) sent++;
  }
  return { total: due.length, sent };
}

export async function notifyEnquiry(e: Enquiry) {
  const admin = adminEnquiryEmail(e);
  const ack = enquiryAckEmail(e);
  await Promise.allSettled([
    process.env.ADMIN_EMAIL
      ? sendEmail({
          to: process.env.ADMIN_EMAIL,
          subject: admin.subject,
          text: admin.text,
          replyTo: e.email,
        })
      : Promise.resolve(),
    e.email
      ? sendEmail({
          to: e.email,
          subject: ack.subject,
          text: ack.text,
          replyTo: process.env.ADMIN_EMAIL,
        })
      : Promise.resolve(),
  ]);
}
