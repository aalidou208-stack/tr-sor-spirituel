"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { CheckCircle2, Download, Smartphone, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextValue {
  canInstallPrompt: boolean;
  isInstalled: boolean;
  isIos: boolean;
  isOnline: boolean;
  triggerInstall: () => Promise<void>;
}

const PwaContext = createContext<PwaContextValue>({
  canInstallPrompt: false,
  isInstalled: false,
  isIos: false,
  isOnline: true,
  triggerInstall: async () => {},
});

export function usePwaInstall() {
  return useContext(PwaContext);
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const ua = navigator.userAgent || "";
    setIsIos(/iPad|iPhone|iPod/.test(ua));

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      Boolean((navigator as any).standalone);
    setIsInstalled(standalone);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowGuide(true);
  }, [deferredPrompt]);

  return (
    <PwaContext.Provider
      value={{
        canInstallPrompt: Boolean(deferredPrompt),
        isInstalled,
        isIos,
        isOnline,
        triggerInstall,
      }}
    >
      {!isOnline && (
        <div className="bg-amber-900 px-4 py-2 text-center text-xs font-medium text-amber-50">
          <span className="inline-flex items-center gap-2">
            <WifiOff className="h-3.5 w-3.5" aria-hidden />
            Mode hors-ligne actif —
            <Link href="/hors-ligne" className="underline underline-offset-2 hover:text-white">
              ouvrir mes prêches enregistrés
            </Link>
          </span>
        </div>
      )}
      {children}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-[120] flex items-end justify-center bg-forest-950/70 p-4 sm:items-center"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-md border border-sand-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-100 text-forest-800">
                  <Smartphone className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h2
                    id="pwa-guide-title"
                    className="font-display text-2xl font-semibold text-forest-900"
                  >
                    Installer Trésor Spirituel
                  </h2>
                  <p className="text-xs text-ink-500">
                    Installation officielle · Aucune alerte de sécurité
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="rounded-full p-1 text-ink-500 hover:bg-sand-100 hover:text-forest-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isInstalled ? (
              <div className="mt-5 flex items-center gap-2 rounded-sm bg-emerald-50 p-3 text-sm text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                L&apos;application est déjà installée sur votre téléphone.
              </div>
            ) : isIos ? (
              <ol className="mt-5 space-y-2.5 text-sm leading-relaxed text-ink-700">
                <li>
                  <strong>1.</strong> Dans Safari, appuyez sur le bouton{" "}
                  <strong>Partager</strong> (carré avec flèche vers le haut).
                </li>
                <li>
                  <strong>2.</strong> Faites défiler et appuyez sur{" "}
                  <strong>« Sur l&apos;écran d&apos;accueil »</strong>.
                </li>
                <li>
                  <strong>3.</strong> Appuyez sur <strong>Ajouter</strong> : l&apos;icône{" "}
                  <em>Trésor Spirituel</em> apparaît comme une application native.
                </li>
              </ol>
            ) : (
              <ol className="mt-5 space-y-2.5 text-sm leading-relaxed text-ink-700">
                <li>
                  <strong>1.</strong> Ouvrez le menu de votre navigateur Chrome / Edge (
                  <strong>⋮</strong> en haut à droite).
                </li>
                <li>
                  <strong>2.</strong> Appuyez sur{" "}
                  <strong>« Installer l&apos;application »</strong> ou{" "}
                  <strong>« Ajouter à l&apos;écran d&apos;accueil »</strong>.
                </li>
                <li>
                  <strong>3.</strong> Confirmez : l&apos;application s&apos;installe
                  instantanément, <strong>sans aucun avertissement</strong>, avec écoute
                  hors-ligne et synchronisation automatique.
                </li>
              </ol>
            )}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-sand-200 pt-4">
              <Link
                href="/hors-ligne"
                onClick={() => setShowGuide(false)}
                className="text-xs font-semibold text-forest-700 underline underline-offset-4 hover:text-gold-700"
              >
                Voir mes audios hors-ligne →
              </Link>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-full bg-forest-800 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-700"
              >
                Compris
              </button>
            </div>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}

export function InstallAppButton({
  variant = "topbar",
  onAfterClick,
}: {
  variant?: "topbar" | "mobile" | "footer" | "card";
  onAfterClick?: () => void;
}) {
  const { isInstalled, triggerInstall } = usePwaInstall();

  const handleClick = async () => {
    onAfterClick?.();
    await triggerInstall();
  };

  if (variant === "topbar") {
    if (isInstalled) {
      return (
        <Link
          href="/hors-ligne"
          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-emerald-200 transition-colors hover:bg-emerald-500/30"
        >
          <CheckCircle2 className="h-3 w-3" aria-hidden />
          <span>Hors-ligne</span>
        </Link>
      );
    }
    return (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-full bg-gold-600/25 px-2.5 py-1 text-gold-300 transition-colors hover:bg-gold-600 hover:text-white"
      >
        <Download className="h-3 w-3" aria-hidden />
        <span>Installer l&apos;app</span>
      </button>
    );
  }

  if (variant === "mobile") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-gold-500"
      >
        <Smartphone className="h-4 w-4" aria-hidden />
        {isInstalled
          ? "Application installée ✓"
          : "Installer l'application (sans alerte)"}
      </button>
    );
  }

  if (variant === "footer") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-500/50 bg-forest-800 px-4 py-2 text-xs font-semibold text-gold-300 transition-colors hover:border-gold-300 hover:bg-gold-600 hover:text-white"
      >
        <Smartphone className="h-3.5 w-3.5" aria-hidden />
        {isInstalled
          ? "Application installée ✓"
          : "Installer l'app (Android & iPhone)"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group w-full bg-forest-900 p-6 text-left text-white transition-colors hover:bg-forest-800"
    >
      <span className="text-gold-300">
        <Smartphone className="h-4 w-4" aria-hidden />
      </span>
      <h3 className="mt-3 font-display text-xl font-semibold text-white">
        Application mobile &amp; Hors-ligne
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-forest-100/80">
        Installez Trésor Spirituel en 1 clic sur Android ou iPhone (sans aucune alerte de
        sécurité), toujours synchronisé avec les nouveaux prêches et lisible hors-ligne.
      </p>
      <span className="eyebrow mt-4 inline-flex items-center gap-1.5 text-[0.58rem] text-gold-300 group-hover:text-white">
        {isInstalled ? "Déjà installée ✓" : "Installer l'application →"}
      </span>
    </button>
  );
}
