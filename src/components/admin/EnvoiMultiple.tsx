"use client";

import { useEffect, useState } from "react";
import { ajouterPrecheAudio } from "@/lib/preches-multiples-actions";

const CHUNK = 8 * 1024 * 1024;
const champ = "mt-1 w-full rounded-sm border border-sand-300 bg-white px-3 py-2.5 text-sm";

type Ligne = { file: File; titre: string; pourcent: number; etat: "attente" | "envoi" | "ok" | "erreur"; message?: string; url?: string };

async function appel(adresse: string, corps: object) {
  const r = await fetch(adresse, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Envoi refusé.");
  return d;
}

/** Envoie le fichier directement à Google Drive, par morceaux. */
async function versDrive(accountId: number, file: File, progres: (n: number) => void): Promise<string> {
  const { sessionUrl } = await appel("/api/drive/session", {
    accountId, name: file.name, mimeType: file.type || "audio/mpeg", size: file.size,
  });
  for (let debut = 0; debut < file.size; debut += CHUNK) {
    const fin = Math.min(debut + CHUNK, file.size);
    let rep: Response | null = null;
    for (let essai = 0; !rep; essai++) {
      try {
        rep = await fetch(sessionUrl, {
          method: "PUT",
          headers: { "Content-Range": `bytes ${debut}-${fin - 1}/${file.size}` },
          body: file.slice(debut, fin),
        });
      } catch (e) {
        if (essai === 2) throw e;
      }
    }
    progres(Math.round((fin / file.size) * 100));
    if (rep.ok) {
      const { id } = await rep.json();
      return (await appel("/api/drive/finish", { accountId, fileId: id })).url;
    }
    if (rep.status !== 308) throw new Error(`Google a refusé le fichier (${rep.status}).`);
  }
  throw new Error("Envoi incomplet.");
}

export function EnvoiMultiple({ predicateurs, existants }: {
  predicateurs: { id: number; nom: string; photo: string | null }[];
  existants: string[];
}) {
  const [comptes, setComptes] = useState<{ id: number; email: string }[]>([]);
  const [compte, setCompte] = useState(0);
  const [preacherId, setPreacherId] = useState(0);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    fetch("/api/drive/accounts")
      .then((r) => r.json())
      .then((d) => {
        setComptes(d.accounts || []);
        setCompte(d.accounts?.[0]?.id || 0);
      })
      .catch(() => setComptes([]));
  }, []);

  useEffect(() => {
    if (!occupe) return;
    const avertir = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", avertir);
    return () => window.removeEventListener("beforeunload", avertir);
  }, [occupe]);

  const choisi = predicateurs.find((p) => p.id === preacherId);
  const maj = (i: number, v: Partial<Ligne>) => setLignes((l) => l.map((x, j) => (j === i ? { ...x, ...v } : x)));
  const restants = lignes.filter((l) => l.etat !== "ok").length;

  async function envoyer() {
    setOccupe(true);
    for (let i = 0; i < lignes.length; i++) {
      const l = lignes[i];
      if (l.etat === "ok") continue;
      if (existants.includes(`${preacherId}|${l.titre.trim().toLowerCase()}`)) {
        maj(i, { etat: "erreur", message: "Ce titre existe déjà chez ce prédicateur." });
        continue;
      }
      maj(i, { etat: "envoi", message: "" });
      try {
        const url = l.url || (await versDrive(compte, l.file, (pourcent) => maj(i, { pourcent })));
        maj(i, { url });
        const { erreur } = await ajouterPrecheAudio({ preacherId, title: l.titre, audioUrl: url, status });
        maj(i, erreur ? { etat: "erreur", message: erreur } : { etat: "ok" });
      } catch (e) {
        maj(i, { etat: "erreur", message: (e as Error).message });
      }
    }
    setOccupe(false);
  }

  return (
    <div className="max-w-2xl space-y-4 rounded-sm border border-sand-200 bg-white p-5 text-sm">
      <label className="block">
        Prédicateur
        <select className={champ} value={preacherId} disabled={occupe} onChange={(e) => setPreacherId(Number(e.target.value))}>
          <option value={0}>Choisir</option>
          {predicateurs.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
        </select>
      </label>
      {choisi && !choisi.photo && <p className="text-red-700">Ce prédicateur n’a pas de photo : les prêches seront sans image.</p>}
      <label className="block">
        <span className="flex items-center justify-between gap-2">
          <span>Compte Google Drive</span>
          <a href="/admin/stockage" className="text-xs text-forest-700 underline hover:text-gold-700">
            + Ajouter / gérer les comptes
          </a>
        </span>
        <select className={champ} value={compte} disabled={occupe} onChange={(e) => setCompte(Number(e.target.value))}>
          {comptes.map((c) => <option key={c.id} value={c.id}>{c.email}</option>)}
        </select>
      </label>
      <label className="block">
        État
        <select className={champ} value={status} disabled={occupe} onChange={(e) => setStatus(e.target.value as "published" | "draft")}>
          <option value="published">Publié immédiatement</option>
          <option value="draft">Brouillon (masqué)</option>
        </select>
      </label>
      <label className="block">
        Fichiers audio
        <input
          type="file" accept="audio/*" multiple disabled={occupe} className={champ}
          onChange={(e) =>
            setLignes(Array.from(e.target.files || []).map((file) => ({
              file, titre: file.name.replace(/\.[^.]+$/, "").replace(/_+/g, " ").trim(), pourcent: 0, etat: "attente",
            })))
          }
        />
      </label>
      {lignes.map((l, i) => (
        <div key={i}>
          <input
            className={champ} aria-label="Titre du prêche" value={l.titre}
            disabled={occupe || l.etat === "ok"} onChange={(e) => maj(i, { titre: e.target.value })}
          />
          <p className={l.etat === "erreur" ? "text-red-700" : "text-ink-500"}>
            {l.etat === "ok" ? "Ajouté" : l.etat === "envoi" ? `Envoi : ${l.pourcent} %` : l.etat === "erreur" ? l.message : "En attente"}
          </p>
        </div>
      ))}
      <button
        type="button" onClick={envoyer} disabled={occupe || !preacherId || !compte || !restants}
        className="rounded-full bg-forest-800 px-6 py-3 text-gold-300 disabled:opacity-50"
      >
        {occupe ? "Envoi en cours, gardez la page ouverte" : `Envoyer ${restants} audio(s)`}
      </button>
    </div>
  );
}
