"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { inscrireAction } from "@/lib/ahmadis-actions";

const CLE = "ts-ahmadi";
const champ = "w-full rounded-sm border border-sand-300 bg-white px-3 py-2.5 text-base text-ink-900";

function lire(): string | null {
  try {
    return localStorage.getItem(CLE);
  } catch {
    return null;
  }
}

export function QuestionAhmadi() {
  const pathname = usePathname();
  const [etat, setEtat] = useState<"rien" | "question" | "formulaire" | "merci">("rien");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const fenetre = useRef<HTMLDivElement>(null);
  const exclu = pathname.startsWith("/admin");

  useEffect(() => {
    const reponse = lire();
    if (reponse === "non" || reponse === "inscrit") return;
    if (reponse === "oui") {
      setEtat("formulaire");
      return;
    }
    const t = setTimeout(() => setEtat("question"), 5000);
    return () => clearTimeout(t);
  }, []);

  const visible = etat !== "rien" && !exclu;

  // Bloque la page derriere la fenetre et arrete les lecteurs.
  useEffect(() => {
    if (!visible) return;
    const autres = Array.from(document.body.children).filter(
      (e): e is HTMLElement => e instanceof HTMLElement && e !== fenetre.current
    );
    autres.forEach((e) => (e.inert = true));
    document.body.style.overflow = "hidden";
    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((m) => m.pause());
    return () => {
      autres.forEach((e) => (e.inert = false));
      document.body.style.overflow = "";
    };
  }, [visible, pathname]);

  const repondre = (reponse: "oui" | "non" | "inscrit" | "") => {
    try {
      localStorage.setItem(CLE, reponse);
    } catch {
      // stockage indisponible : la question reviendra
    }
  };

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur("");
    setEnvoi(true);
    const r = await inscrireAction(new FormData(e.currentTarget)).catch(() => ({
      ok: false,
      erreur: "Connexion impossible, réessayez.",
    }));
    setEnvoi(false);
    if (!r.ok) return setErreur(r.erreur || "Erreur.");
    repondre("inscrit");
    setEtat("merci");
  }

  if (!visible) return null;

  return createPortal(
    <div ref={fenetre} role="dialog" aria-modal="true" className="fixed inset-0 z-[100] overflow-y-auto bg-black/80 p-4">
      <div className="mx-auto my-8 w-full max-w-lg rounded-sm bg-white p-5 text-ink-900 shadow-2xl">
        {etat === "question" && (
          <div className="text-center">
            <p className="font-display text-3xl font-semibold text-forest-800">Êtes-vous ahmadi ?</p>
            <div className="mt-6 flex justify-center gap-4">
              <button type="button" onClick={() => { repondre("oui"); setEtat("formulaire"); }} className="rounded-full bg-forest-800 px-10 py-3 text-white">
                Oui
              </button>
              <button type="button" onClick={() => { repondre("non"); setEtat("rien"); }} className="rounded-full border border-forest-700 px-10 py-3 text-forest-800">
                Non
              </button>
            </div>
          </div>
        )}

        {etat === "formulaire" && (
          <form onSubmit={envoyer} className="space-y-3">
            <p className="font-display text-2xl font-semibold text-forest-800">Enregistrez-vous pour continuer</p>
            <input name="lastName" required placeholder="Nom *" className={champ} />
            <input name="firstName" required placeholder="Prénom *" className={champ} />
            <label className="block text-sm">
              Date de naissance *
              <input name="birthDate" type="date" required min="1900-01-01" className={champ} />
            </label>
            <select name="sex" required defaultValue="" className={champ}>
              <option value="" disabled>Homme ou femme *</option>
              <option value="H">Homme</option>
              <option value="F">Femme</option>
            </select>
            <input name="country" required placeholder="Pays *" className={champ} />
            <input name="region" required placeholder="Région *" className={champ} />
            <input name="jamaat" required placeholder="Jama'at *" className={champ} />
            <input name="whatsapp" type="tel" required placeholder="Numéro WhatsApp avec indicatif *" className={champ} />
            <input name="missionary" placeholder="Missionnaire régional (facultatif)" className={champ} />
            <textarea name="story" rows={4} maxLength={3000} placeholder="Comment avez-vous accepté la Jama'at ? (facultatif)" className={champ} />
            <input name="site" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            <label className="flex items-start gap-2 text-sm">
              <input name="accord" type="checkbox" required className="mt-1" />
              J'accepte que ces informations soient conservées par la Jama'at pour son recensement. Si j'ai moins de 18 ans, un parent est d'accord.
            </label>
            {erreur && <p className="text-sm text-red-700">{erreur}</p>}
            <button type="submit" disabled={envoi} className="w-full rounded-full bg-forest-800 py-3 text-white disabled:opacity-60">
              {envoi ? "Envoi…" : "M'enregistrer"}
            </button>
            <button type="button" onClick={() => { repondre(""); setEtat("question"); }} className="w-full text-sm text-ink-500 underline">
              J'ai cliqué sur « Oui » par erreur
            </button>
          </form>
        )}

        {etat === "merci" && (
          <div className="text-center">
            <p className="font-display text-2xl text-forest-800">Merci, vous êtes enregistré. JazakAllah !</p>
            <button type="button" onClick={() => setEtat("rien")} className="mt-5 rounded-full bg-forest-800 px-8 py-3 text-white">
              Continuer
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
