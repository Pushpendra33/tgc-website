"use client";

import Image from "next/image";
import { useState } from "react";
import { X } from "lucide-react";
import type { Photo } from "@/lib/images";

export function GalleryGrid({ photos }: { photos: Photo[] }) {
  const tags = ["All", ...Array.from(new Set(photos.map((p) => p.tag)))];
  const [tag, setTag] = useState("All");
  const [open, setOpen] = useState<Photo | null>(null);
  const shown = tag === "All" ? photos : photos.filter((p) => p.tag === tag);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter photos">
        {tags.map((t) => (
          <button key={t} type="button" aria-pressed={t === tag} onClick={() => setTag(t)} className={`chip ${t === tag ? "!border-led text-ink" : "text-ink-muted hover:text-ink"}`}>
            {t}
          </button>
        ))}
      </div>
      <ul className="mt-8 columns-1 gap-3 sm:columns-2 lg:columns-3">
        {shown.map((p) => (
          <li key={p.alt} className="mb-3 break-inside-avoid">
            <button type="button" onClick={() => setOpen(p)} className="group block w-full overflow-hidden rounded-xl border border-line" aria-label={`Open photo: ${p.alt}`}>
              <Image src={p.src} alt={p.alt} placeholder="blur" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]" />
            </button>
          </li>
        ))}
      </ul>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={open.alt} className="fixed inset-0 z-[60] grid place-items-center bg-black/85 p-4" onClick={() => setOpen(null)}>
          <button type="button" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white" aria-label="Close photo" autoFocus onClick={() => setOpen(null)}>
            <X aria-hidden />
          </button>
          <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <Image src={open.src} alt={open.alt} sizes="100vw" className="max-h-[82vh] w-auto rounded-lg object-contain" />
            <figcaption className="mt-3 text-center text-sm text-ink-muted">{open.alt}</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
