"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import { GALLERY_CATEGORIES, type Photo, type VideoClip } from "@/lib/images";
import { MediaModal, type MediaItem } from "./MediaModal";

type MediaTypeFilter = "all" | "photos" | "videos";

export function GalleryGrid({ photos, videos = [] }: { photos: Photo[]; videos?: VideoClip[] }) {
  const countByTag = (t: Photo["tag"]) =>
    photos.filter((p) => p.tag === t).length + videos.filter((v) => v.tag === t).length;
  const categories = GALLERY_CATEGORIES.filter((t) => countByTag(t) > 0);
  const tags: ("All" | Photo["tag"])[] = ["All", ...categories];
  const [tag, setTag] = useState<"All" | Photo["tag"]>("All");
  const [kind, setKind] = useState<MediaTypeFilter>("all");
  const [open, setOpen] = useState<MediaItem | null>(null);

  const shownPhotos = kind === "videos" ? [] : tag === "All" ? photos : photos.filter((p) => p.tag === tag);
  const shownVideos = kind === "photos" ? [] : tag === "All" ? videos : videos.filter((v) => v.tag === tag);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery by category">
          {tags.map((t) => {
            const count = t === "All" ? photos.length + videos.length : countByTag(t);
            return (
              <button key={t} type="button" aria-pressed={t === tag} onClick={() => setTag(t)} className={`chip ${t === tag ? "!border-led text-ink" : "text-ink-muted hover:text-ink"}`}>
                {t} <span className="text-xs opacity-65">({count})</span>
              </button>
            );
          })}
        </div>
        {videos.length > 0 && (
          <div className="flex gap-1.5" role="group" aria-label="Filter by media type">
            {(
              [
                ["all", "All media"],
                ["photos", "Photos"],
                ["videos", "Videos"],
              ] as const
            ).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)} className={`chip ${kind === value ? "bg-led text-ink-dark !border-led" : "text-ink-muted hover:text-ink"}`}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <ul className="mt-8 columns-1 gap-3 sm:columns-2 lg:columns-3">
        {shownVideos.map((v) => (
          <li key={v.src} className="mb-3 break-inside-avoid">
            <button type="button" onClick={() => setOpen({ kind: "video", item: v })} className="group relative block w-full overflow-hidden rounded-xl border border-line bg-graphite-deep text-left" aria-label={`Play video: ${v.alt}`}>
              <Image src={v.poster} alt={v.alt} placeholder="blur" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" aria-hidden />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-graphite/85 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur">
                <Play className="size-3.5 fill-led text-led" aria-hidden /> Video · {v.duration}
              </span>
              <span className="absolute bottom-2.5 left-3 rounded-md bg-graphite/80 px-2 py-0.5 text-xs text-ink backdrop-blur">{v.tag}</span>
            </button>
          </li>
        ))}
        {shownPhotos.map((p) => (
          <li key={p.alt} className="mb-3 break-inside-avoid">
            <button type="button" onClick={() => setOpen({ kind: "photo", item: p })} className="group block w-full overflow-hidden rounded-xl border border-line" aria-label={`Open photo: ${p.alt}`}>
              <Image src={p.src} alt={p.alt} placeholder="blur" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]" />
            </button>
          </li>
        ))}
      </ul>

      {shownPhotos.length === 0 && shownVideos.length === 0 && (
        <p className="mt-10 text-sm text-ink-muted">No {kind === "videos" ? "videos" : "media"} in this category yet.</p>
      )}

      <MediaModal media={open} onClose={() => setOpen(null)} />
    </>
  );
}
