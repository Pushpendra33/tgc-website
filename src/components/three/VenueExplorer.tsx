"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Maximize2 } from "lucide-react";
import { img } from "@/lib/images";
import { modes, type ModeId } from "./venue-modes";

const VenueScene = dynamic(() => import("./VenueScene"), {
  ssr: false,
  loading: () => <Poster label="Loading the 3D room…" />,
});

function Poster({ label }: { label?: string }) {
  return (
    <div className="absolute inset-0">
      <Image src={img.overview} alt="The TGC room in Jaipur seen from the stairs" fill priority placeholder="blur" sizes="(min-width: 1280px) 680px, (min-width: 1024px) 52vw, 92vw" className="object-cover opacity-60" />
      {label && <span className="chip absolute bottom-4 left-4 bg-graphite/80">{label}</span>}
    </div>
  );
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** One room, five setups. Pick a setup and the 3D room rearranges itself. */
export function VenueExplorer() {
  const [mode, setMode] = useState<ModeId>("work");
  const [focus, setFocus] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  useEffect(() => setWebgl(hasWebGL()), []);
  const m = modes.find((x) => x.id === mode)!;

  return (
    <div className="relative">
      <div role="radiogroup" aria-label="Room setup" className="mb-3 grid grid-cols-5 gap-1 rounded-xl border border-line bg-graphite-deep p-1">
        {modes.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={x.id === mode}
            onClick={() => {
              setMode(x.id);
              setFocus(true);
            }}
            className={`flex flex-col items-center gap-0.5 rounded-lg px-1 py-2 text-sm font-medium transition-colors sm:flex-row sm:justify-center sm:gap-2 ${
              x.id === mode ? "bg-led text-ink-dark" : "text-ink-muted hover:bg-white/5 hover:text-ink"
            }`}
          >
            <span aria-hidden className="text-lg leading-none">
              {x.emoji}
            </span>
            {x.label}
          </button>
        ))}
      </div>

      <div className="relative">
      <div className="relative h-[360px] overflow-hidden rounded-[var(--radius-panel)] border border-line bg-graphite-deep sm:h-[500px] lg:h-[560px]">
        {webgl === false ? <Poster /> : webgl && <VenueScene mode={mode} focus={focus} />}

        {focus && (
          <button type="button" onClick={() => setFocus(false)} className="chip absolute right-3 top-3 z-20 bg-graphite/85 text-ink hover:border-led">
            <Maximize2 className="size-3.5" aria-hidden /> Whole room
          </button>
        )}

      </div>
        <div className="panel z-20 mt-3 p-4 shadow-2xl sm:absolute sm:bottom-3 sm:left-3 sm:mt-0 sm:w-[23rem]" aria-live="polite">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="t-h3">{m.title}</h3>
            <span className="shrink-0 font-display font-semibold text-led">{m.price}</span>
          </div>
          <p className="mt-1.5 text-[0.92rem] leading-snug text-ink-muted">{m.blurb}</p>
          <div className="mt-3 flex gap-2">
            <Link href={m.book} className="btn btn-primary !px-3.5 !py-2 text-sm">
              Book this
            </Link>
            <Link href={m.href} className="btn btn-ghost !px-3.5 !py-2 text-sm">
              Details
            </Link>
          </div>
        </div>
      </div>
      <p className="mt-3 text-sm text-ink-muted">One 400 sq ft room, five setups. Drag to turn it.</p>
    </div>
  );
}
