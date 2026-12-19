"use client";

import { motion } from "framer-motion";
import { useRef } from "react";

export interface StickerSpec {
  emoji: string;
  label: string;
  x: string; // CSS left
  y: string; // CSS top
  r: number; // rotation deg
}

/** Laptop-style emoji stickers you can drag around - like the sticker-covered laptops at TGC. */
export function Stickers({
  items,
  className = "",
}: {
  items: StickerSpec[];
  className?: string;
}) {
  const bounds = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={bounds}
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {items.map((s) => (
        <motion.button
          key={s.label}
          type="button"
          aria-label={`${s.label} sticker (drag me)`}
          title="Drag me"
          drag
          dragConstraints={bounds}
          dragElastic={0.15}
          whileDrag={{ scale: 1.15, rotate: 0, zIndex: 30 }}
          whileHover={{ scale: 1.08 }}
          initial={{ rotate: s.r }}
          className="sticker pointer-events-auto absolute cursor-grab active:cursor-grabbing"
          style={{ left: s.x, top: s.y }}
        >
          <span aria-hidden>{s.emoji}</span>
        </motion.button>
      ))}
    </div>
  );
}
