import { DriveUploadField } from "@/components/admin/DriveUploadField";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { ArticleMediaAdmin } from "@/components/admin/ArticleMediaAdmin";
import { saveArticleAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { toDatetimeLocal } from "@/lib/format";
import { SECTIONS, sectionLabel, type SectionKey } from "@/lib/sections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Fiche d'article" };

const inputCls =
  "mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none";

const ALL_CATEGORIES = Object.values(SECTIONS).flatMap((s) => s.categories);

export default async function AdminArticleFormPage({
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

  const article = !isNew && Number.isFinite(numericId)
    ? (await db.select().from(articles).where(eq(articles.id, numericId)).limit(1))[0] ?? null
    : null;

  if (!isNew && !article) {
    return (
      <Shell admin={admin} title="Article introuvable" subtitle="Cette publication n'existe pas.">
        <Link href="/admin/contenus" className="eyebrow text-[0.6rem] text-forest-700">
          ← Retour à la liste
        </Link>
      </Shell>
    );
  }

  const currentSection = (article?.section || "histoire") as SectionKey;
  const sectionCategories = SECTIONS[currentSection]?.categories ?? [];

  return (
    <Shell
      admin={admin}
      title={isNew ? "Nouvel article" : article?.title || "Article"}
      subtitle={isNew ? "Choisissez la section puis rédigez la publication" : `Modifier · /${article?.slug}`}
    >
      <Notice searchParams={sp} basePath="/admin/contenus" />

      <Link
        href="/admin/contenus"
        className="eyebrow mb-5 inline-flex items-center gap-2 text-[0.58rem] text-forest-700 hover:text-gold-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Retour à la liste
      </Link>

      <form action={saveArticleAction} className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5 rounded-sm border border-sand-200 bg-white p-5">
          <input type="hidden" name="id" value={article?.id ?? 0} />
          <input type="hidden" name="slug" value={article?.slug || ""} />

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Titre *</span>
            <input
              name="title"
              required
              defaultValue={article?.title || ""}
              placeholder="Titre de la publication"
              className={inputCls}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Section *</span>
              <select name="section" defaultValue={article?.section || "histoire"} className={inputCls}>
                <option value="histoire">{sectionLabel("histoire")} — Histoire</option>
                <option value="mka">{sectionLabel("mka")} — MKA Burkina Faso</option>
                <option value="ansar">{sectionLabel("ansar")} — Ansarullah Burkina Faso</option>
                <option value="actualites">{sectionLabel("actualites")} — Actualités</option>
              </select>
              <span className="mt-1 block text-[0.7rem] text-ink-500">
                La section détermine la page d'accueil de l'article.
              </span>
            </label>
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Catégorie</span>
              <input
                name="category"
                list="categories-list"
                defaultValue={article?.category || ""}
                placeholder={sectionCategories[0] || "Catégorie"}
                className={inputCls}
              />
              <datalist id="categories-list">
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
          </div>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Chapô (extrait affiché en carte)</span>
            <textarea
              name="excerpt"
              rows={3}
              defaultValue={article?.excerpt || ""}
              placeholder="Résumé de deux ou trois phrases."
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Texte détaillé</span>
            <textarea
              name="body"
              rows={16}
              defaultValue={article?.body || ""}
              placeholder={"Rédigez le texte ici.\n\nSéparez les paragraphes par une ligne vide.\n1. Les listes numérotées sont reconnues automatiquement."}
              className={`${inputCls} font-mono text-[0.85rem] leading-relaxed`}
            />
            <span className="mt-1 block text-[0.7rem] text-ink-500">
              Les paragraphes vides créent un nouveau paragraphe ; une ligne commençant par « 1. »
              devient une liste numérotée.
            </span>
          </label>
        </div>

        <div className="space-y-5">
          <div className="rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="eyebrow text-[0.58rem] text-gold-700">Publication</h2>

            <label className="mt-4 block">
              <span className="eyebrow text-[0.55rem] text-ink-700">État</span>
              <select name="status" defaultValue={article?.status || "published"} className={inputCls}>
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
                defaultValue={toDatetimeLocal(article?.publishedAt) || toDatetimeLocal(new Date())}
                className={inputCls}
              />
            </label>
          </div>

          <div className="rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="eyebrow text-[0.58rem] text-gold-700">Image principale</h2>
            <DriveUploadField name="coverUrl" label="Image principale (lien ou envoi de fichier)" accept="image/*" as="image" placeholder="https://.../article.jpg" defaultValue={article?.coverUrl || ""} />
            <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-sm border border-dashed border-sand-300 bg-sand-100">
              {article?.coverUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={article.coverUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="eyebrow flex h-full w-full items-center justify-center text-[0.5rem] text-ink-500">
                  Aucune image
                </span>
              )}
            </div>
          </div>

          <div className="rounded-sm border border-sand-200 bg-sand-100 p-5 text-[0.75rem] leading-relaxed text-ink-600">
            <p className="eyebrow mb-2 text-[0.55rem] text-gold-700">Pièces jointes</p>
            Les photos, audios et vidéos s'ajoutent en bas de cette page, après le premier enregistrement. Les documents PDF de cet article s'ajoutent depuis{" "}
            <Link href="/admin/medias" className="text-forest-700 underline">
              Médias &amp; galeries
            </Link>{" "}
            en renseignant l'identifiant de l'article.
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="eyebrow rounded-full bg-forest-800 px-6 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
            >
              Enregistrer
            </button>
            <Link
              href="/admin/contenus"
              className="eyebrow rounded-full border border-sand-300 px-6 py-3 text-[0.6rem] text-ink-700 transition-colors hover:border-forest-700"
            >
              Annuler
            </Link>
          </div>
        </div>
      </form>

      {article && <ArticleMediaAdmin articleId={article.id} />}
    </Shell>
  );
}
