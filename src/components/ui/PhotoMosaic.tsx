import Image from "next/image";
import type { Photo } from "@/lib/images";

/** Fills a 4-column grid with no gaps for 5 or 8 photos. */
const spans = ["md:col-span-2 md:row-span-2", "", "", "", "", "md:col-span-2", "", ""];

export function PhotoMosaic({ photos, priority = false, tags = true }: { photos: Photo[]; priority?: boolean; tags?: boolean }) {
  return (
    <div className="grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[210px] md:grid-cols-4">
      {photos.map((p, i) => (
        <figure key={p.alt} className={`group relative overflow-hidden rounded-xl border border-line ${spans[i % spans.length]}`}>
          <Image
            src={p.src}
            alt={p.alt}
            fill
            sizes="(min-width: 768px) 25vw, 50vw"
            placeholder="blur"
            priority={priority && i < 2}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {tags && <figcaption className="absolute bottom-2 left-2 rounded-md bg-graphite/80 px-2 py-0.5 text-xs text-ink backdrop-blur">{p.tag}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
