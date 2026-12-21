"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Play, X } from "lucide-react";
import { youtubeId } from "@/lib/format";

const EVENEMENT = "carte-lecture";

function driveId(url: string): string | null {
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? m[1] : null;
}

/** Bouton Play sur une carte de preche : lecture sans quitter la page. */
export function CardPlayer({
  url,
  type,
  title,
  children,
}: {
  url?: string | null;
  type: string;
  title: string;
  children: ReactNode;
}) {
  const [on, setOn] = useState(false);
  const [echec, setEchec] = useState(false);
  const [cle] = useState(() => Math.random().toString(36).slice(2));

  // Une seule carte joue a la fois.
  useEffect(() => {
    const fermer = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== cle) setOn(false);
    };
    window.addEventListener(EVENEMENT, fermer);
    return () => window.removeEventListener(EVENEMENT, fermer);
  }, [cle]);

  if (!url) return <>{children}</>;

  const yt = youtubeId(url);
  const drive = driveId(url);
  const src = drive ? `/api/drive/stream/${drive}` : url;
  const audio = type === "audio";

  // Arrete les autres lecteurs.
  const seul = (actuel?: HTMLMediaElement) => {
    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => {
      if (m !== actuel) m.pause();
    });
    window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: cle }));
  };

  // Audio : petit lecteur toujours visible sous l'image, un seul clic pour ecouter.
  if (audio && !yt && !(drive && echec)) {
    return (
      <div>
        {children}
        <audio
          controls
          preload="none"
          src={src}
          aria-label={`Ecouter : ${title}`}
          onPlay={(e) => seul(e.currentTarget)}
          onError={() => {
            setEchec(true);
            setOn(true);
          }}
          className="block w-full px-2 pt-3"
        />
      </div>
    );
  }

  const lire = () => {
    seul();
    setEchec(false);
    setOn(true);
  };

  let lecteur: ReactNode = null;
  if (on) {
    if (yt || (drive && echec)) {
      lecteur = (
        <iframe
          src={
            yt
              ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`
              : `https://drive.google.com/file/d/${drive}/preview`
          }
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          className={audio && !yt ? "h-44 w-full border-0" : "aspect-[16/10] w-full border-0 bg-black"}
        />
      );
    } else {
      lecteur = (
        <video controls autoPlay playsInline src={src} onError={() => setEchec(true)} className="aspect-[16/10] w-full bg-black" />
      );
    }
  }

  // Video : le lecteur remplace l'image. Audio : l'image reste visible.
  const remplaceImage = on && (!audio || Boolean(yt));

  return (
    <div>
      {!remplaceImage && (
        <div className="relative">
          {children}
          {!on && (
            <button
              type="button"
              onClick={lire}
              aria-label={`Lire : ${title}`}
              className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold-600 text-white shadow-lg transition-transform hover:scale-110"
            >
              <Play className="ml-0.5 h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      )}
      {lecteur}
      {on && (
        <button type="button" onClick={() => setOn(false)} className="flex w-full items-center justify-center gap-1 py-2 text-xs text-ink-500">
          <X className="h-3 w-3" aria-hidden /> Fermer le lecteur
        </button>
      )}
    </div>
  );
}
