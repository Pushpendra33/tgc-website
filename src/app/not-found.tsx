import Link from "next/link";

export default function NotFound() {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="text-6xl" aria-hidden>
          🏓
        </p>
        <h1 className="t-h2 mt-4">That one went off the table</h1>
        <p className="mt-3 text-ink-muted">The page you were looking for doesn’t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-led">
            Back to TGC
          </Link>
          <Link href="/book" className="btn btn-ghost">
            Book a slot
          </Link>
        </div>
      </div>
    </section>
  );
}
