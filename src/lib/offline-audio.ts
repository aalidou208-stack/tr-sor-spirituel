"use client";

export const AUDIO_CACHE_NAME = "tresor-audio-v1";
const META_KEY = "tresor_offline_audio_v1";

export interface OfflineAudioItem {
  streamUrl: string;
  title: string;
  pageUrl: string;
  poster?: string;
  sizeBytes: number;
  savedAt: string;
}

// Verrou global : 1 seul téléchargement audio à la fois pour protéger Google Drive / Cloudflare
let activeDownloadUrl: string | null = null;

export function isOfflineStorageSupported(): boolean {
  return typeof window !== "undefined" && "caches" in window;
}

export function listOfflineAudio(): OfflineAudioItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMeta(items: OfflineAudioItem[]) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("tresor-offline-updated"));
  } catch {
    // ignore storage quota errors on metadata
  }
}

export async function isAudioSaved(streamUrl: string): Promise<boolean> {
  if (!isOfflineStorageSupported()) return false;
  try {
    const cache = await caches.open(AUDIO_CACHE_NAME);
    const hit = await cache.match(streamUrl);
    return Boolean(hit);
  } catch {
    return false;
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 Mo";
  const mb = bytes / (1024 * 1024);
  return mb >= 10 ? `${mb.toFixed(0)} Mo` : `${mb.toFixed(1)} Mo`;
}

export function getActiveDownloadUrl(): string | null {
  return activeDownloadUrl;
}

export async function saveAudioOffline(
  item: { streamUrl: string; title: string; pageUrl: string; poster?: string },
  onProgress?: (pct: number) => void
): Promise<OfflineAudioItem> {
  if (!isOfflineStorageSupported()) {
    throw new Error("Votre navigateur ne prend pas en charge le stockage hors-ligne.");
  }
  if (activeDownloadUrl && activeDownloadUrl !== item.streamUrl) {
    throw new Error("Un autre enregistrement est déjà en cours. Patientez quelques secondes.");
  }

  activeDownloadUrl = item.streamUrl;
  try {
    onProgress?.(2);
    // Passe toujours par /api/drive/stream/<id> -> relais Cloudflare
    const response = await fetch(item.streamUrl, { mode: "cors", credentials: "same-origin" });
    if (!response.ok) {
      throw new Error(`Erreur réseau (HTTP ${response.status})`);
    }

    const total = Number(response.headers.get("content-length") || "0");
    const contentType = response.headers.get("content-type") || "audio/mpeg";

    let blob: Blob;
    if (response.body && total > 0) {
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          onProgress?.(Math.min(99, Math.round((received / total) * 100)));
        }
      }
      blob = new Blob(chunks as BlobPart[], { type: contentType });
    } else {
      onProgress?.(50);
      blob = await response.blob();
    }

    if (blob.size < 8192) {
      throw new Error("Le fichier audio téléchargé semble incomplet.");
    }

    const cache = await caches.open(AUDIO_CACHE_NAME);
    const cacheResp = new Response(blob, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(blob.size),
        "Accept-Ranges": "bytes",
      },
    });
    await cache.put(item.streamUrl, cacheResp);
    onProgress?.(100);

    const saved: OfflineAudioItem = {
      streamUrl: item.streamUrl,
      title: item.title,
      pageUrl: item.pageUrl,
      poster: item.poster,
      sizeBytes: blob.size,
      savedAt: new Date().toISOString(),
    };

    const current = listOfflineAudio().filter((x) => x.streamUrl !== item.streamUrl);
    saveMeta([saved, ...current]);
    return saved;
  } finally {
    activeDownloadUrl = null;
  }
}

export async function removeOfflineAudio(streamUrl: string): Promise<void> {
  if (isOfflineStorageSupported()) {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      await cache.delete(streamUrl);
    } catch {
      // ignore
    }
  }
  const next = listOfflineAudio().filter((x) => x.streamUrl !== streamUrl);
  saveMeta(next);
}
