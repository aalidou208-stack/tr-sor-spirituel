import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { saveSermonAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/db";
import { sermons } from "@/db/schema";
import { eq } from "drizzle-orm";
import { listPreachers } from "@/lib/queries";
import { toDatetimeLocal } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Fiche de prêche" };

const inputCls =
  "mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none";

const THEMES = [
  "Foi et prière",
  "Famille",
  "Jeunesse",
  "Vie communautaire",
  "Histoire",
  "Ramadan",
  "Missions et appel",
  "Morale",
];

export default async function AdminSermonFormPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdminPage();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "nouveau";
  const numericId = Number(id);
  const preachers = await listPreachers(false);

  const sermon = !isNew && Number.isFinite(numericId)
    ? (await db.select().from(sermons).where(eq(sermons.id, numericId)).limit(1))[0] ?? null
    : null;

  if (!isNew && !sermon) {
    return (
      <Shell admin={admin} title="Prêche introuvable" subtitle="Cette publication n'existe pas.">
        <Link href="/admin/preches" className="eyebrow text-[0.6rem] text-forest-700">
          ← Retour à la liste
        </Link>
      </Shell>
    );
  }

  return (
    <Shell
      admin={admin}
      title={isNew ? "Nouveau prêche" : sermon?.title || "Prêche"}
      subtitle={
        isNew
          ? "Vidéo YouTube, fichier vidéo ou fichier audio"
          : `Modifier la publication · /${sermon?.slug}`
      }
    >
      <Notice searchParams={sp} basePath="/admin/preches" />

      <Link
        href="/admin/preches"
        className="eyebrow mb-5 inline-flex items-center gap-2 text-[0.58rem] text-forest-700 hover:text-gold-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Retour à la liste
      </Link>

      <form action={saveSermonAction} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5 rounded-sm border border-sand-200 bg-white p-5">
          <input type="hidden" name="id" value={sermon?.id ?? 0} />
          <input type="hidden" name="slug" value={sermon?.slug || ""} />

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Titre *</span>
            <input
              name="title"
              required
              defaultValue={sermon?.title || ""}
              placeholder="Titre du prêche ou de l'enseignement"
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Résumé (affiché sur la carte)</span>
            <textarea
              name="summary"
              rows={2}
              defaultValue={sermon?.summary || ""}
              placeholder="Une ou deux phrases."
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Description détaillée</span>
            <textarea
              name="body"
              rows={8}
              defaultValue={sermon?.body || ""}
              placeholder="Points abordés, références citées, contexte…"
              className={inputCls}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Prédicateur</span>
              <select name="preacherId" defaultValue={sermon?.preacherId ? String(sermon.preacherId) : ""} className={inputCls}>
                <option value="">— Aucun —</option>
                {preachers.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.fullName}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Thème / catégorie</span>
              <input
                name="category"
                list="themes-list"
                defaultValue={sermon?.category || ""}
                placeholder="Ex. Foi et prière"
                className={inputCls}
              />
              <datalist id="themes-list">
                {THEMES.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </label>
          </div>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Lieu du prêche</span>
            <input
              name="place"
              defaultValue={sermon?.place || ""}
              placeholder="Ouagadougou, Bobo-Dioulasso…"
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Lecture (YouTube, fichier vidéo ou audio)</span>
            <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
              <input
                name="videoUrl"
                defaultValue={sermon?.videoUrl || ""}
                placeholder="https://youtube.com/watch?v=…"
                className="rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
              />
              <input
                name="audioUrl"
                defaultValue={sermon?.audioUrl || ""}
                placeholder="https://…/audio.mp3"
                className="rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
              />
            </div>
            <span className="mt-1 block text-[0.7rem] text-ink-500">
              Collez un lien YouTube pour le lecteur intégré, ou l'URL d'un fichier hébergé
              (mp4 / mp3).
            </span>
          </label>
        </div>

        <div className="space-y-5">
          <div className="rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="eyebrow text-[0.58rem] text-gold-700">Publication</h2>

            <label className="mt-4 block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Type de contenu</span>
              <select name="type" defaultValue={sermon?.type || "video"} className={inputCls}>
                <option value="video">Vidéo</option>
                <option value="audio">Audio</option>
              </select>
            </label>

            <label className="mt-4 block">
              <span className="eyebrow text-[0.55rem] text-ink-700">État</span>
              <select name="status" defaultValue={sermon?.status || "published"} className={inputCls}>
                <option value="published">Publié immédiatement</option>
                <option value="scheduled">Programmé (date future)</option>
                <option value="draft">Brouillon (masqué)</option>
              </select>
            </label>

            <label className="mt-4 block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Date de publication</span>
              <input
                type="datetime-local"
                name="publishedAt"
                defaultValue={toDatetimeLocal(sermon?.publishedAt) || toDatetimeLocal(new Date())}
                className={inputCls}
              />
            </label>
          </div>

          <div className="rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="eyebrow text-[0.58rem] text-gold-700">Image de couverture</h2>
            <label className="mt-4 block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Chemin ou URL</span>
              <input
                name="coverUrl"
                defaultValue={sermon?.coverUrl || ""}
                placeholder="/images/couverture.jpg"
                className={inputCls}
              />
            </label>
            <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-sm border border-dashed border-sand-300 bg-sand-100">
              {sermon?.coverUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={sermon.coverUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="eyebrow flex h-full w-full items-center justify-center text-[0.5rem] text-ink-500">
                  Aucune couverture
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="eyebrow rounded-full bg-forest-800 px-6 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
            >
              Enregistrer
            </button>
            <Link
              href="/admin/preches"
              className="eyebrow rounded-full border border-sand-300 px-6 py-3 text-[0.6rem] text-ink-700 transition-colors hover:border-forest-700"
            >
              Annuler
            </Link>
          </div>
        </div>
      </form>
    </Shell>
  );
}
