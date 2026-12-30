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

const driveStream = (id: string) => `/api/drive/stream/${id}`;
const drivePreview = (id: string) => `https://drive.google.com/file/d/${id}/preview`;

/** Adresse affichable d'une image (les liens Drive passent par le site). */
function imageSrc(url?: string | null): string | null {
  const id = driveId(url);
  return id ? driveStream(id) : url || null;
}

/** Image du preche, entiere (sans recadrage). */
function Cover({ url, title }: { url?: string | null; title: string }) {
  const src = imageSrc(url);
  if (!src) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={title} className="mb-4 max-h-[70vh] w-full rounded-sm bg-forest-950 object-contain" />
  );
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

/** Vignette cliquable : le lecteur lourd (iframe) ne se charge qu'au clic. */
function Facade({
  poster,
  title,
  src,
  allow,
}: {
  poster?: string | null;
  title: string;
  src: string;
  allow: string;
}) {
  const [on, setOn] = useState(false);
  if (on) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-sm bg-black shadow-lift">
        <iframe src={src} title={title} allow={allow} allowFullScreen className="h-full w-full" />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setOn(true)}
      aria-label={`Lire : ${title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-sm bg-forest-950 shadow-lift"
    >
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover opacity-90" />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent" />
      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold-600 text-white shadow-lg transition-transform group-hover:scale-110">
        <Play className="ml-1 h-7 w-7" aria-hidden />
      </span>
    </button>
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
  const [driveFailed, setDriveFailed] = useState(false);
  const yt = youtubeId(url);
  const image = imageSrc(poster);
  if (yt) {
    return (
      <Facade
        poster={image || `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`}
        title={title}
        src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      />
    );
  }
  const drive = driveId(url);
  if (drive) {
    if (driveFailed) {
      return <Facade poster={image} title={title} src={drivePreview(drive)} allow="autoplay; fullscreen" />;
    }
    return (
      <video
        controls
        playsInline
        preload="metadata"
        poster={image || undefined}
        src={driveStream(drive)}
        onError={() => setDriveFailed(true)}
        className="aspect-video w-full rounded-sm bg-black shadow-lift"
      >
        Votre navigateur ne prend pas en charge la lecture vidéo.
      </video>
    );
  }
  if (url && /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
    return (
      <video
        controls
        playsInline
        preload="metadata"
        poster={image || undefined}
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

export function AudioPlayer({
  url,
  title,
  poster,
}: {
  url?: string | null;
  title: string;
  poster?: string | null;
}) {
  const [driveFailed, setDriveFailed] = useState(false);
  if (!url) {
    return (
      <EmptyState
        label="audio"
        message="Aucun fichier audio n'est encore lié à cette publication. Ajoutez un lien ou envoyez un fichier depuis le tableau de bord pour activer le lecteur."
      />
    );
  }
  const drive = driveId(url);
  if (drive && driveFailed) {
    return (
      <div className="rounded-sm border border-sand-200 bg-white p-4 shadow-lift">
        <Cover url={poster} title={title} />
        <p className="eyebrow mb-3 text-[0.6rem] text-gold-700">Écouter · {title}</p>
        <iframe
          src={drivePreview(drive)}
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
      <Cover url={poster} title={title} />
      <p className="eyebrow mb-3 text-[0.6rem] text-gold-700">Écouter · {title}</p>
      <audio
        controls
        preload="metadata"
        className="w-full"
        src={drive ? driveStream(drive) : url}
        onError={drive ? () => setDriveFailed(true) : undefined}
      >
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

  if (!url) return null;
  const drive = driveId(url);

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
      <audio ref={audioRef} src={drive ? driveStream(drive) : url} preload="none" className="h-9 flex-1" />
      <FileText className="hidden h-4 w-4 text-ink-300 sm:block" aria-hidden />
    </div>
  );
}
