"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Headphones, Smartphone, Trash2, Wifi, WifiOff } from "lucide-react";
import {
  formatBytes,
  listOfflineAudio,
  removeOfflineAudio,
  type OfflineAudioItem,
} from "@/lib/offline-audio";
import { usePwaInstall } from "@/components/site/PwaProvider";

export function OfflineLibraryClient() {
  const [items, setItems] = useState<OfflineAudioItem[]>([]);
  const { isInstalled, isOnline, triggerInstall } = usePwaInstall();

  const refresh = () => setItems(listOfflineAudio());

  useEffect(() => {
    refresh();
    window.addEventListener("tresor-offline-updated", refresh);
    return () => window.removeEventListener("tresor-offline-updated", refresh);
  }, []);

  const totalBytes = items.reduce((acc, it) => acc + (it.sizeBytes || 0), 0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="rounded-sm bg-forest-900 p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="eyebrow inline-flex items-center gap-2 text-[0.6rem] text-gold-300">
              {isOnline ? (
                <>
                  <Wifi className="h-3.5 w-3.5" aria-hidden /> En ligne
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" aria-hidden /> Mode hors-ligne
                </>
              )}
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              Mes prêches hors-ligne
            </h1>
            <p className="mt-2 text-sm text-forest-100/80">
              {items.length} audio{items.length > 1 ? "s" : ""} enregistré
              {items.length > 1 ? "s" : ""} sur cet appareil · {formatBytes(totalBytes)} utilisés
            </p>
          </div>

          {!isInstalled && (
            <button
              type="button"
              onClick={() => triggerInstall()}
              className="inline-flex items-center gap-2 rounded-full bg-gold-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-gold-500"
            >
              <Smartphone className="h-4 w-4" aria-hidden />
              Installer l&apos;application
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-sm border border-dashed border-sand-300 bg-white p-10 text-center">
          <Headphones className="mx-auto h-9 w-9 text-gold-600" aria-hidden />
          <h2 className="mt-4 font-display text-2xl font-semibold text-forest-800">
            Aucun audio encore enregistré hors-ligne
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-500">
            Ouvrez n&apos;importe quel prêche puis cliquez sur{" "}
            <strong>« Enregistrer pour écoute hors-ligne »</strong> sous le lecteur audio. Vous
            pourrez ensuite l&apos;écouter ici même sans aucune connexion Internet.
          </p>
          <Link
            href="/preches"
            className="mt-6 inline-flex items-center rounded-full bg-forest-800 px-6 py-2.5 text-sm font-medium text-gold-300 hover:bg-forest-700"
          >
            Parcourir les prêches
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {items.map((it) => (
            <li
              key={it.streamUrl}
              className="rounded-sm border border-sand-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link
                    href={it.pageUrl || "/preches"}
                    className="font-display text-xl font-semibold text-forest-800 hover:text-gold-700"
                  >
                    {it.title}
                  </Link>
                  <p className="mt-1 text-xs text-ink-500">
                    Disponible hors-ligne · {formatBytes(it.sizeBytes)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeOfflineAudio(it.streamUrl).then(refresh)}
                  aria-label={`Supprimer ${it.title}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  Supprimer
                </button>
              </div>
              <audio
                controls
                preload="metadata"
                src={it.streamUrl}
                className="mt-4 w-full"
              >
                Votre navigateur ne prend pas en charge la lecture audio.
              </audio>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
