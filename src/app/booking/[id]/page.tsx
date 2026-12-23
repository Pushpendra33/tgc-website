import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import Image from "next/image";
import { PrintButton } from "@/components/booking/PrintButton";
import logoLight from "../../../../public/brand/tgc-logo-wordmark-light.png";
import logoDark from "../../../../public/brand/tgc-logo-wordmark-dark.png";
import { repo } from "@/lib/db";
import { googleCalendarUrl, whenText } from "@/lib/notify/templates";
import { inr } from "@/lib/services";
import { fullAddress, site } from "@/lib/site";
import { formatDate } from "@/lib/time";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Your booking",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string; new?: string }>;
}) {
  const { id } = await params;
  const { t, new: isNew } = await searchParams;
  const b = await repo().getBooking(id);
  if (!b || !t || b.accessToken !== t) notFound();
  const paid = b.status === "confirmed";
  const failed = b.status === "failed";
  const cancelled = b.status === "cancelled";
  const calUrl = paid ? googleCalendarUrl(b) : null;

  return (
    <section className="wrap max-w-3xl py-12 md:py-16">
      <div className="no-print">
        {paid ? (
          <div className="flex items-center gap-3 text-led">
            <CheckCircle2 className="size-7" aria-hidden />
            <p className="font-display text-xl font-semibold">
              {isNew ? "Payment received. You’re booked!" : "Booking confirmed"}
            </p>
          </div>
        ) : failed ? (
          <div className="flex flex-wrap items-center justify-between gap-3 text-carrom">
            <div className="flex items-center gap-3">
              <AlertTriangle className="size-7" aria-hidden />
              <p className="font-display text-xl font-semibold">
                Payment failed - this slot was not reserved.
              </p>
            </div>
            <Link
              href={`/book?plan=${b.planId}`}
              className="btn btn-led !py-2 text-sm"
            >
              Try booking again
            </Link>
          </div>
        ) : cancelled ? (
          <div className="flex flex-wrap items-center justify-between gap-3 text-carrom">
            <div className="flex items-center gap-3">
              <AlertTriangle className="size-7" aria-hidden />
              <div>
                <p className="font-display text-xl font-semibold">
                  This booking was cancelled and the slot was released.
                </p>
                {b.cancelReason && (
                  <p className="text-sm text-ink-muted">Reason: {b.cancelReason}</p>
                )}
              </div>
            </div>
            <Link
              href={`/book?plan=${b.planId}`}
              className="btn btn-led !py-2 text-sm"
            >
              Book another slot
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-ink-muted">
            <Clock className="size-7" aria-hidden />
            <p className="font-display text-xl font-semibold">
              Waiting for payment confirmation - refresh in a minute.
            </p>
          </div>
        )}
      </div>

      <article className="panel mt-6 overflow-hidden print:border-0">
        <div className="led-strip" aria-hidden />
        <div className="p-6 md:p-8">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Image
                src={logoLight}
                alt="Techeve Gaming and Co-working"
                className="h-10 w-auto print:hidden"
                sizes="200px"
              />
              <Image
                src={logoDark}
                alt=""
                aria-hidden
                className="hidden h-10 w-auto print:block"
                sizes="200px"
              />
              <p className="mt-2 text-sm text-ink-muted">
                {fullAddress() || "Jaipur, Rajasthan"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-ink-muted">Booking ID</p>
              <p className="font-display text-xl font-semibold">{b.id}</p>
            </div>
          </header>

          <dl className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {[
              ["Space", `${b.serviceName} - ${b.planLabel}`],
              ...(b.movieTitle ? [["Movie", b.movieTitle]] : []),
              ["When", whenText(b)],
              [
                b.movieTitle
                  ? "Seats"
                  : b.mode === "package"
                    ? "Members"
                    : "Guests",
                String(b.persons),
              ],
              ["Booked by", `${b.customer.name}`],
              ["Phone", b.customer.phone],
              ["Email", b.customer.email],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-ink-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <table className="mt-8 w-full text-left">
            <caption className="sr-only">Bill</caption>
            <tbody>
              <tr className="border-b border-line">
                <td className="py-3">{b.lineLabel}</td>
                <td className="py-3 text-right">{inr(b.subtotal)}</td>
              </tr>
              {b.discount != null && b.discount > 0 && (
                <tr className="border-b border-line text-led">
                  <td className="py-3">
                    Discount{b.couponCode ? ` (${b.couponCode})` : ""}
                  </td>
                  <td className="py-3 text-right">−{inr(b.discount)}</td>
                </tr>
              )}
              {b.tax > 0 && (
                <tr className="border-b border-line">
                  <td className="py-3">GST</td>
                  <td className="py-3 text-right">{inr(b.tax)}</td>
                </tr>
              )}
              <tr>
                <td className="py-3 font-display text-lg font-semibold">
                  {paid ? "Total paid" : "Total due"}
                </td>
                <td className="py-3 text-right font-display text-2xl font-bold">
                  {inr(b.amount)}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="mt-2 text-sm text-ink-muted">
            {b.amount === 0
              ? `100% waived via coupon${b.couponCode ? ` (${b.couponCode})` : ""}.`
              : b.razorpay?.paymentId
                ? `Razorpay payment ${b.razorpay.paymentId}.`
                : "Payment pending."}{" "}
            Booked on {formatDate(b.createdAt.slice(0, 10))}.
          </p>
          {b.customer.notes && (
            <p className="mt-6 rounded-lg bg-white/[0.04] p-4 text-sm">
              Your note: {b.customer.notes}
            </p>
          )}
        </div>
      </article>

      <div className="no-print mt-6 flex flex-wrap gap-3">
        <PrintButton />
        {calUrl && (
          <a
            href={calUrl}
            target="_blank"
            rel="noopener"
            className="btn btn-led"
          >
            Add to Google Calendar (2h reminder)
          </a>
        )}
        <a
          href={site.mapsUrl}
          target="_blank"
          rel="noopener"
          className="btn btn-ghost"
        >
          Get directions
        </a>
        <Link href="/" className="btn btn-ghost">
          Back to TGC
        </Link>
      </div>
      <p className="no-print mt-6 text-sm text-ink-muted">
        A copy of this receipt was sent to {b.customer.email}. Need to
        reschedule? Reply to that email at least 12 hours before your slot.
      </p>
    </section>
  );
}
