"use client";

import Image from "next/image";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { Photo, VideoClip } from "@/lib/images";

export type MediaItem = { kind: "photo"; item: Photo } | { kind: "video"; item: VideoClip };

/** Accessible lightbox dialog for gallery photos and video clips. */
export function MediaModal({ media, onClose }: { media: MediaItem | null; onClose: () => void }) {
  useEffect(() => {
    if (!media) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [media, onClose]);

  if (!media) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label={media.item.alt} className="fixed inset-0 z-[60] grid place-items-center bg-black/85 p-4" onClick={onClose}>
      <button type="button" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close media" autoFocus onClick={onClose}>
        <X aria-hidden />
      </button>
      <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        {media.kind === "photo" ? (
          <Image src={media.item.src} alt={media.item.alt} sizes="100vw" className="max-h-[82vh] w-auto rounded-lg object-contain" />
        ) : (
          <video key={media.item.src} src={media.item.src} poster={media.item.poster.src} controls autoPlay playsInline preload="metadata" className="max-h-[82vh] w-auto max-w-full rounded-lg bg-black" />
        )}
        <figcaption className="mt-3 text-center text-sm text-ink-muted">{media.item.alt}</figcaption>
      </figure>
    </div>
  );
}
