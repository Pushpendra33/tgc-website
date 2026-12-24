"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { mainNav, spacesNav } from "@/lib/nav";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [spacesOpen, setSpacesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showBar, setShowBar] = useState(true);
  const spacesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
    setSpacesOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!spacesOpen) return;
    const close = (e: MouseEvent) => {
      if (!spacesRef.current?.contains(e.target as Node)) setSpacesOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setSpacesOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [spacesOpen]);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors ${scrolled || open ? "bg-graphite/92 backdrop-blur-md" : "bg-graphite/40 backdrop-blur-sm"}`}
    >
      {showBar && (
        <div className="border-b border-emerald-500/30 bg-graphite-deep/95 text-xs sm:text-sm">
          <div className="wrap flex items-center justify-between gap-2 py-2">
            <Link
              href="/book?plan=movie-ticket#checkout"
              className="flex-1 truncate font-medium text-ink hover:text-led"
            >
              🟢 Road to Doomsday: Iron Man on the big screen this Saturday at
              TGC. <span className="text-led underline">Book now →</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowBar(false)}
              aria-label="Hide announcement"
              className="shrink-0 text-ink-muted hover:text-ink"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      )}
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <div className="relative" ref={spacesRef}>
            <button
              type="button"
              aria-expanded={spacesOpen}
              aria-controls="spaces-menu"
              onClick={() => setSpacesOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[0.95rem] font-medium text-ink-muted hover:text-ink"
            >
              Spaces <ChevronDown className={`size-4 transition-transform ${spacesOpen ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {spacesOpen && (
              <div id="spaces-menu" className="panel absolute left-0 top-full mt-2 w-[22rem] p-2 shadow-2xl">
                {spacesNav.map((s) => (
                  <Link
                    key={s.href}
                    href={s.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-white/5 ${active(s.href) ? "bg-white/5" : ""}`}
                  >
                    <span className="text-xl" aria-hidden>
                      {s.emoji}
                    </span>
                    <span className="flex-1">
                      <span className="block font-medium text-ink">{s.label}</span>
                      <span className="block text-sm text-ink-muted">{s.hint}</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          {mainNav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-[0.95rem] font-medium hover:text-ink ${active(n.href) ? "text-ink" : "text-ink-muted"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/book" className="btn btn-led hidden !py-2.5 sm:inline-flex">
            Book a slot
          </Link>
          <button
            type="button"
            className="inline-grid size-10 place-items-center rounded-md text-ink lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
      <div className="led-strip animate-led-on opacity-70" aria-hidden />

      {open && (
        <nav aria-label="Mobile" className="wrap max-h-[calc(100dvh-4rem)] overflow-y-auto pb-8 pt-4 lg:hidden">
          <p className="mb-2 text-sm text-ink-muted">Spaces</p>
          <ul className="grid gap-1">
            {spacesNav.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-lg hover:bg-white/5">
                  <span aria-hidden>{s.emoji}</span> {s.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-4 grid gap-1 border-t border-line pt-4">
            {mainNav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block rounded-lg px-2 py-2.5 text-lg hover:bg-white/5">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/contact" className="block rounded-lg px-2 py-2.5 text-lg hover:bg-white/5">
                Contact
              </Link>
            </li>
          </ul>
          <Link href="/book" className="btn btn-led mt-6 w-full">
            Book a slot
          </Link>
        </nav>
      )}
    </header>
  );
}
