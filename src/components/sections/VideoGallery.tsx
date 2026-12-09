"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import type { VideoClip } from "@/lib/images";
import { MediaModal } from "./MediaModal";

/** Responsive grid of video poster cards that open in a video player modal. */
export function VideoGallery({ videos }: { videos: VideoClip[] }) {
  const [open, setOpen] = useState<VideoClip | null>(null);

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {videos.map((v) => (
          <li key={v.src}>
            <button type="button" onClick={() => setOpen(v)} className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-graphite-deep text-left" aria-label={`Play video: ${v.alt}`}>
              <Image src={v.poster} alt={v.alt} fill placeholder="blur" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" aria-hidden />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-graphite/85 px-2.5 py-1 text-xs font-medium text-ink backdrop-blur">
                <Play className="size-3 fill-led text-led" aria-hidden /> {v.duration}
              </span>
              <span className="absolute bottom-2.5 left-3 right-3 line-clamp-2 text-xs font-medium text-ink">{v.alt}</span>
            </button>
          </li>
        ))}
      </ul>
      <MediaModal media={open ? { kind: "video", item: open } : null} onClose={() => setOpen(null)} />
    </>
  );
}
