"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Photo = { id: number; url: string; caption: string | null };

const bouton =
  "absolute top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white";

/** Photos qui defilent toutes les 4 secondes, avec fleches et glissement du doigt. */
export function Diaporama({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState(0);
  const depart = useRef<number | null>(null);
  const total = photos.length;
  const courant = index % total;
  const aller = (pas: number) => setIndex((courant + pas + total) % total);

  // Le minuteur repart apres chaque changement de photo.
  useEffect(() => {
    if (total < 2) return;
    const t = setTimeout(() => setIndex((courant + 1) % total), 4000);
    return () => clearTimeout(t);
  }, [courant, total]);

  return (
    <figure>
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-sm bg-forest-950"
        onTouchStart={(e) => (depart.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (depart.current === null) return;
          const ecart = e.changedTouches[0].clientX - depart.current;
          depart.current = null;
          if (Math.abs(ecart) > 40) aller(ecart < 0 ? 1 : -1);
        }}
      >
        <div
          className="flex h-full transition-transform duration-700"
          style={{ transform: `translateX(-${courant * 100}%)` }}
        >
          {photos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.id} src={p.url} alt={p.caption || "Photographie"} className="h-full w-full shrink-0 object-contain" />
          ))}
        </div>
        {total > 1 && (
          <>
            <button type="button" onClick={() => aller(-1)} aria-label="Photo précédente" className={`${bouton} left-2`}>
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => aller(1)} aria-label="Photo suivante" className={`${bouton} right-2`}>
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      <figcaption className="mt-2 text-center text-sm text-ink-500">
        {photos[courant].caption ? `${photos[courant].caption} · ` : ""}
        {courant + 1} / {total}
      </figcaption>
    </figure>
  );
}
