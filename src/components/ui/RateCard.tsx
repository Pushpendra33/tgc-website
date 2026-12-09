import Link from "next/link";
import { Check } from "lucide-react";
import { findService, inr, unitLabel } from "@/lib/services";

/** Menu-board style rate card for one service. */
export function RateCard({ serviceId, tone = "dark" }: { serviceId: string; tone?: "dark" | "light" }) {
  const service = findService(serviceId);
  if (!service) return null;
  const muted = tone === "dark" ? "text-ink-muted" : "text-ink-dark-muted";
  return (
    <div className="panel overflow-hidden">
      <div className="led-strip" aria-hidden />
      <ul className="divide-y divide-line/70">
        {service.plans.map((p) => (
          <li key={p.id} className="grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-start md:p-7">
            <div>
              <div className="flex items-baseline gap-3">
                <h3 className="t-h3">{p.label}</h3>
                <span className="hidden flex-1 border-b-2 border-dotted border-line md:block" aria-hidden />
              </div>
              <ul className={`mt-3 grid gap-1.5 text-[0.95rem] sm:grid-cols-2 ${muted}`}>
                {p.includes.map((inc) => (
                  <li key={inc} className="flex gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-led" aria-hidden />
                    {inc}
                  </li>
                ))}
              </ul>
              {p.note && <p className={`mt-3 text-sm ${muted}`}>{p.note}</p>}
            </div>
            <div className="flex items-center justify-between gap-4 md:flex-col md:items-end">
              <p className="text-right">
                <span className="font-display text-3xl font-bold">{inr(p.price)}</span>
                <span className={`block text-sm ${muted}`}>{unitLabel(p)}</span>
              </p>
              <Link href={`/book?plan=${p.id}`} className="btn btn-primary !px-4 !py-2.5">
                Book {p.mode === "package" ? "plan" : "slot"}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
