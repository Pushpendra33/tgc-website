"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { avengerzLink } from "@/lib/site";

const SEEN_KEY = "tgc-road-to-doomsday-seen";

export function RoadToDoomsdayPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
    } catch {
      /* ignore storage errors */
    }
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function dismiss() {
    setOpen(false);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore storage errors */
    }
  }

  if (!open) return null;

  const joinHref = avengerzLink();
  const joinExternal = joinHref.startsWith("http");

  return (
    <div
      className="no-print fixed inset-0 z-[90] grid place-items-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rtd-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="panel relative w-full max-w-xl overflow-hidden border-emerald-500/40 bg-graphite-deep shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close announcement"
          className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-black/65 text-ink hover:bg-black/90"
        >
          <X className="size-5" aria-hidden />
        </button>

        <div className="relative aspect-video w-full bg-black">
          <Image
            src="/images/road-to-doomsday.jpg"
            alt="Road to Doomsday weekend Marvel movie recap watch poster at TGC Jaipur"
            fill
            sizes="(max-width: 640px) 100vw, 576px"
            className="object-cover"
            priority
          />
        </div>

        <div className="p-5 sm:p-6">
          <h2 id="rtd-popup-title" className="t-h3 text-2xl">
            Road to Doomsday 🟢
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted sm:text-base">
            Calling all Marvel fans. Weekend movie recap watches on the big
            screen at TGC.
          </p>
          <p className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 sm:text-sm">
            Sat 26 Dec: Iron Man · Sun 27 Dec: reveal soon
          </p>

          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/book?plan=movie-ticket#checkout"
              onClick={dismiss}
              className="btn btn-led flex-1 sm:flex-none"
            >
              Book your seat
            </Link>
            {joinExternal ? (
              <a
                href={joinHref}
                target="_blank"
                rel="noopener"
                onClick={dismiss}
                className="btn btn-ghost flex-1 sm:flex-none"
              >
                Join AvengerZ
              </a>
            ) : (
              <Link
                href={joinHref}
                onClick={dismiss}
                className="btn btn-ghost flex-1 sm:flex-none"
              >
                Join AvengerZ
              </Link>
            )}
          </div>

          <p className="mt-3 text-xs text-ink-muted">
            Pay online with UPI, card or netbanking. Seats are limited.
          </p>
        </div>
      </div>
    </div>
  );
}
