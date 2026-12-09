import Link from "next/link";

export function CtaBand({
  title = "Come for the desk. Stay for the rally.",
  body = "Pick a slot, pay online with UPI or card, and get your confirmation on email and WhatsApp in seconds.",
  primary = { href: "/book", label: "Book a slot" },
  secondary = { href: "/contact", label: "Plan a visit" },
}: {
  title?: string;
  body?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="relative overflow-hidden">
      <div className="slats absolute inset-0" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-r from-graphite/90 via-graphite/70 to-graphite/30" aria-hidden />
      <div className="led-strip absolute inset-x-0 top-0" aria-hidden />
      <div className="wrap relative py-20 md:py-24">
        <h2 className="t-h2 max-w-3xl">{title}</h2>
        <p className="t-lead measure mt-4 text-ink/80">{body}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={primary.href} className="btn btn-led">
            {primary.label}
          </Link>
          <Link href={secondary.href} className="btn btn-ghost">
            {secondary.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
