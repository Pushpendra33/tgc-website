"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

/** Floating scroll-to-top button that appears after scrolling down the page. */
export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  const bottomOffset = site.whatsapp ? "bottom-22" : "bottom-5";

  return (
    <button
      type="button"
      onClick={() => {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      }}
      aria-label="Scroll to top"
      title="Back to top"
      className={`no-print fixed ${bottomOffset} right-5 z-40 inline-grid size-12 place-items-center rounded-full border border-line bg-graphite-deep/90 text-ink shadow-[0_8px_24px_rgb(0_0_0/0.35)] backdrop-blur transition-all hover:scale-105 hover:border-led hover:text-led`}
    >
      <ArrowUp className="size-5" aria-hidden />
    </button>
  );
}
