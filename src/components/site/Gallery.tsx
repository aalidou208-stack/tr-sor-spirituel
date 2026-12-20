"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type GalleryItem = { id: number; url: string; caption: string | null };

export function Gallery({ items, emptyLabel = "Aucune photographie publiée pour l'instant." }: { items: GalleryItem[]; emptyLabel?: string }) {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (dir: number) => setOpen((i) => (i === null ? null : (i + dir + items.length) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  if (!items.length) {
    return (
      <p className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-5 py-8 text-center text-sm text-ink-500">
        {emptyLabel}
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOpen(i)}
            className="group relative aspect-[4/3] overflow-hidden rounded-sm border border-sand-200 bg-forest-900"
            aria-label={`Agrandir : ${item.caption || `Photographie ${i + 1}`}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.url}
              alt={item.caption || `Photographie ${i + 1}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-forest-950/0 transition-colors group-hover:bg-forest-950/35" />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-forest-950/95 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Fermer"
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-gold-600 hover:text-gold-300"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
              aria-label="Image précédente"
              className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-gold-600 hover:text-gold-300 sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
              aria-label="Image suivante"
              className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-gold-600 hover:text-gold-300 sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={items[open].url}
                alt={items[open].caption || "Photographie"}
                className="max-h-[75vh] w-auto rounded-sm object-contain"
              />
              <figcaption className="mt-4 text-center text-sm text-forest-100/85">
                {items[open].caption || `Photographie ${open + 1} / ${items.length}`}
              </figcaption>
            </figure>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
