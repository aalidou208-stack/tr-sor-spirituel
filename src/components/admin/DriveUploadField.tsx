"use client";

import { useEffect, useRef, useState } from "react";
import { UploadCloud } from "lucide-react";

type Account = { id: number; email: string };

const CHUNK = 8 * 1024 * 1024; // multiple de 256 Kio, exige par Google

function putChunk(
  url: string,
  blob: Blob,
  start: number,
  total: number,
  onProgress: (loaded: number) => void
): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Range", "bytes " + start + "-" + (start + blob.size - 1) + "/" + total);
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () => resolve({ status: xhr.status, text: xhr.responseText });
    xhr.onerror = () => reject(new Error("Coupure reseau pendant l'envoi."));
    xhr.send(blob);
  });
}

/** Reduit les photos (1920 px max) avant l'envoi : plus rapide et plus legeres pour les visiteurs. */
async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1920 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/**
 * Champ "lien ou envoi de fichier".
 * as = "image"   : stocke une adresse d'image (balise img)
 * as = "preview" : stocke l'adresse du lecteur Drive (video, audio, PDF)
 * as = "auto"    : image -> adresse d'image, autre fichier -> lecteur Drive
 */
export function DriveUploadField({
  name,
  label,
  accept,
  placeholder,
  defaultValue,
  hint,
  as = "preview",
  required = false,
  autoSubmit = false,
}: {
  name: string;
  label: string;
  accept: string;
  placeholder: string;
  defaultValue?: string | null;
  hint?: string;
  as?: "image" | "preview" | "auto";
  required?: boolean;
  autoSubmit?: boolean;
}) {
  const [value, setValue] = useState(defaultValue || "");
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [accountId, setAccountId] = useState<number>(0);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const busy = progress !== null;

  useEffect(() => {
    fetch("/api/drive/accounts")
      .then((r) => r.json())
      .then((d) => {
        const list: Account[] = d.accounts || [];
        setAccounts(list);
        if (list[0]) setAccountId(list[0].id);
      })
      .catch(() => setAccounts([]));
  }, []);

  async function onPick(picked: File | undefined) {
    if (!picked) return;
    setError("");
    setProgress(0);
    try {
      const wantsImage = as === "image" || (as === "auto" && picked.type.startsWith("image/"));
      const file = wantsImage ? await compressImage(picked) : picked;

      const sessionRes = await fetch("/api/drive/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId,
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          size: file.size,
        }),
      });
      const session = await sessionRes.json();
      if (!sessionRes.ok || !session.sessionUrl) throw new Error(session.error || "Session d'envoi refusee.");

      let offset = 0;
      let fileId = "";
      while (offset < file.size) {
        const end = Math.min(offset + CHUNK, file.size);
        const blob = file.slice(offset, end);
        let result: { status: number; text: string } | null = null;
        for (let attempt = 0; attempt < 3 && !result; attempt++) {
          try {
            result = await putChunk(session.sessionUrl, blob, offset, file.size, (loaded) =>
              setProgress(Math.round(((offset + loaded) / file.size) * 100))
            );
          } catch (e) {
            if (attempt === 2) throw e;
          }
        }
        if (!result) throw new Error("Envoi interrompu.");
        if (result.status === 200 || result.status === 201) {
          fileId = JSON.parse(result.text).id;
          offset = file.size;
        } else if (result.status === 308) {
          offset = end;
        } else {
          throw new Error("Google a refuse un morceau du fichier (" + result.status + ").");
        }
      }
      if (!fileId) throw new Error("Google n'a pas renvoye l'identifiant du fichier.");

      const finishRes = await fetch("/api/drive/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId, fileId }),
      });
      const finish = await finishRes.json();
      if (!finishRes.ok || !finish.url) throw new Error(finish.error || "Partage du fichier impossible.");
      setValue(wantsImage ? finish.imageUrl : finish.url);
      if (autoSubmit) setTimeout(() => inputRef.current?.form?.requestSubmit(), 100);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const showThumb = as !== "preview" && /^(https?:\/\/|\/)/.test(value) && !value.includes("/preview");

  return (
    <div className="mt-4 block first:mt-0">
      <span className="eyebrow text-[0.55rem] text-ink-700">{label}</span>
      <input
        name={name}
        value={value}
        required={required}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
      />

      <div className="mt-2 flex flex-wrap items-center gap-3">
        {accounts === null ? (
          <span className="text-xs text-ink-500">Chargement des comptes Drive…</span>
        ) : accounts.length > 0 ? (
          <>
            <select
              value={accountId}
              onChange={(e) => setAccountId(Number(e.target.value))}
              disabled={busy}
              className="rounded-sm border border-sand-300 bg-white px-2.5 py-2 text-xs focus:border-gold-600 focus:outline-none"
              aria-label="Compte Google Drive"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.email}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="eyebrow inline-flex items-center gap-2 rounded-full border border-forest-700 px-4 py-2 text-[0.55rem] text-forest-700 transition-colors hover:bg-forest-100 disabled:opacity-50"
            >
              <UploadCloud className="h-3.5 w-3.5" aria-hidden />
              {busy ? "Envoi en cours : " + progress + " %" : "Envoyer un fichier"}
            </button>
            <a
              href="/admin/stockage"
              className="text-xs text-forest-700 underline hover:text-gold-700"
            >
              + Ajouter un compte
            </a>
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              className="hidden"
              onChange={(e) => onPick(e.target.files?.[0])}
            />
          </>
        ) : (
          <a href="/admin/stockage" className="text-xs text-forest-700 underline">
            Connectez d'abord un compte Google Drive pour envoyer un fichier
          </a>
        )}
      </div>

      {busy && (
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand-200">
          <div className="h-full bg-gold-600 transition-all" style={{ width: (progress ?? 0) + "%" }} />
        </div>
      )}
      {showThumb && !busy && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-2 h-20 w-auto rounded-sm border border-sand-200 object-cover" />
      )}
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
      {hint && <span className="mt-1 block text-[0.7rem] text-ink-500">{hint}</span>}
    </div>
  );
}
