"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, Headphones, Pause, Play } from "lucide-react";
import { youtubeId } from "@/lib/format";

/** Identifiant d'un fichier Google Drive a partir de son lien. */
function driveId(url?: string | null): string | null {
  if (!url) return null;
  const m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? m[1] : null;
}

function EmptyState({ label, message }: { label: string; message: string }) {
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-forest-700 bg-forest-900 p-8 text-center">
      <span className="text-gold-300">
        {label === "audio" ? <Headphones className="h-7 w-7" /> : <Play className="h-7 w-7" />}
      </span>
      <p className="eyebrow text-[0.6rem] text-gold-300">
        {label === "audio" ? "Lecteur audio" : "Lecteur vidéo"}
      </p>
      <p className="max-w-md text-sm leading-relaxed text-forest-100/75">{message}</p>
    </div>
  );
}

export function VideoPlayer({
  url,
  poster,
  title,
}: {
  url?: string | null;
  poster?: string | null;
  title: string;
}) {
  const yt = youtubeId(url);
  if (yt) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-sm bg-black shadow-lift">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${yt}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          className="h-full w-full"
        />
      </div>
    );
  }
  const drive = driveId(url);
  if (drive) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-sm bg-black shadow-lift">
        <iframe
          src={`https://drive.google.com/file/d/${drive}/preview`}
          title={title}
          allow="autoplay; fullscreen"
          allowFullScreen
          loading="lazy"
          className="h-full w-full"
        />
      </div>
    );
  }
  if (url && /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
    return (
      <video
        controls
        preload="metadata"
        poster={poster || undefined}
        className="aspect-video w-full rounded-sm bg-black shadow-lift"
      >
        <source src={url} />
        Votre navigateur ne prend pas en charge la lecture vidéo.
      </video>
    );
  }
  return (
    <EmptyState
      label="video"
      message="Aucune vidéo n'est encore liée à cette publication. Renseignez un lien YouTube ou envoyez un fichier depuis le tableau de bord pour activer le lecteur."
    />
  );
}

export function AudioPlayer({ url, title }: { url?: string | null; title: string }) {
  if (!url) {
    return (
      <EmptyState
        label="audio"
        message="Aucun fichier audio n'est encore lié à cette publication. Ajoutez un lien ou envoyez un fichier depuis le tableau de bord pour activer le lecteur."
      />
    );
  }
  const drive = driveId(url);
  if (drive) {
    return (
      <div className="rounded-sm border border-sand-200 bg-white p-4 shadow-lift">
        <p className="eyebrow mb-3 text-[0.6rem] text-gold-700">Écouter · {title}</p>
        <iframe
          src={`https://drive.google.com/file/d/${drive}/preview`}
          title={title}
          allow="autoplay"
          loading="lazy"
          className="h-44 w-full rounded-sm border-0"
        />
      </div>
    );
  }
  return (
    <div className="rounded-sm border border-sand-200 bg-white p-4 shadow-lift">
      <p className="eyebrow mb-3 text-[0.6rem] text-gold-700">Écouter · {title}</p>
      <audio controls preload="metadata" className="w-full">
        <source src={url} />
        Votre navigateur ne prend pas en charge la lecture audio.
      </audio>
    </div>
  );
}

/** Mini lecteur réutilisable pour les listes. */
export function MiniAudio({ url, label }: { url?: string | null; label: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    const onEnd = () => setPlaying(false);
    el.addEventListener("ended", onEnd);
    return () => el.removeEventListener("ended", onEnd);
  }, []);

  if (!url || driveId(url)) return null;

  return (
    <div className="flex items-center gap-3 rounded-sm border border-sand-200 bg-sand-50 px-3 py-2">
      <button
        type="button"
        aria-label={playing ? `Mettre en pause : ${label}` : `Lire : ${label}`}
        onClick={() => {
          const el = audioRef.current;
          if (!el) return;
          if (el.paused) {
            el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
          } else {
            el.pause();
            setPlaying(false);
          }
        }}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest-800 text-gold-300 transition-colors hover:bg-forest-700"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>
      <audio ref={audioRef} src={url} preload="none" className="h-9 flex-1" />
      <FileText className="hidden h-4 w-4 text-ink-300 sm:block" aria-hidden />
    </div>
  );
}
