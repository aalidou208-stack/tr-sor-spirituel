import type { Metadata } from "next";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import {
  addBannerSlideAction,
  deleteBannerSlideAction,
  moveBannerSlideAction,
  saveBannerAction,
} from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { allBanners } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gestion des bannières" };

const inputCls =
  "mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none";

const LABELS: Record<string, string> = {
  home: "Accueil",
  histoire: "Histoire",
  mka: "MKA Burkina Faso",
  ansar: "Ansarullah Burkina Faso",
};

export default async function AdminBannersPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const banners = await allBanners();

  return (
    <Shell
      admin={admin}
      title="Bannières"
      subtitle="Chaque section possède sa propre bannière, ses propres images et sa propre durée de défilement."
    >
      <Notice searchParams={sp} basePath="/admin/bannieres" />

      <div className="space-y-8">
        {banners.map((b) => (
          <section key={b.id} className="overflow-hidden rounded-sm border border-sand-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 bg-sand-50 px-5 py-4">
              <div>
                <h2 className="font-display text-xl font-semibold text-forest-800">
                  {LABELS[b.key] || b.key}
                </h2>
                <p className="text-[0.75rem] text-ink-500">
                  Clé technique : <code className="rounded bg-sand-200 px-1">{b.key}</code> ·{" "}
                  {b.slides.length} image{b.slides.length > 1 ? "s" : ""}
                </p>
              </div>
              <span
                className={`eyebrow rounded-full px-3 py-1.5 text-[0.55rem] ${
                  b.active ? "bg-forest-100 text-forest-700" : "bg-sand-200 text-ink-500"
                }`}
              >
                {b.active ? "Bannière active" : "Bannière désactivée"}
              </span>
            </div>

            <div className="grid gap-6 p-5 lg:grid-cols-[1fr_1.1fr]">
              {/* textes et réglages */}
              <form action={saveBannerAction} className="space-y-4">
                <input type="hidden" name="key" value={b.key} />

                <label className="block">
                  <span className="eyebrow text-[0.55rem] text-ink-700">Titre affiché</span>
                  <input name="title" defaultValue={b.title || ""} className={inputCls} />
                </label>

                <label className="block">
                  <span className="eyebrow text-[0.55rem] text-ink-700">Texte de présentation</span>
                  <textarea name="subtitle" rows={3} defaultValue={b.subtitle || ""} className={inputCls} />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow text-[0.55rem] text-ink-700">Libellé du bouton</span>
                    <input name="ctaLabel" defaultValue={b.ctaLabel || ""} className={inputCls} />
                  </label>
                  <label className="block">
                    <span className="eyebrow text-[0.55rem] text-ink-700">Lien du bouton</span>
                    <input name="ctaHref" defaultValue={b.ctaHref || ""} placeholder="/preches" className={inputCls} />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="eyebrow text-[0.55rem] text-ink-700">
                      Durée de défilement (ms)
                    </span>
                    <input
                      type="number"
                      name="intervalMs"
                      min={2000}
                      max={30000}
                      step={500}
                      defaultValue={b.intervalMs}
                      className={inputCls}
                    />
                    <span className="mt-1 block text-[0.7rem] text-ink-500">
                      5000 = 5 secondes (2000 à 30000).
                    </span>
                  </label>
                  <label className="mt-7 flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="active"
                      defaultChecked={b.active}
                      className="h-4 w-4 accent-[#0b3b2e]"
                    />
                    <span className="text-sm text-ink-700">Afficher cette bannière</span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="eyebrow rounded-full bg-forest-800 px-6 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
                >
                  Enregistrer la bannière
                </button>
              </form>

              {/* images */}
              <div className="space-y-4">
                <h3 className="eyebrow text-[0.58rem] text-gold-700">Images du carrousel</h3>

                <ul className="space-y-3">
                  {b.slides.map((s, i) => (
                    <li
                      key={s.id}
                      className="flex items-center gap-3 rounded-sm border border-sand-200 bg-sand-50 p-2.5"
                    >
                      <span className="h-16 w-24 shrink-0 overflow-hidden rounded-sm bg-forest-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={s.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-ink-900">
                          {s.caption || "Sans légende"}
                        </span>
                        <span className="block truncate text-[0.7rem] text-ink-500">{s.url}</span>
                      </span>

                      <span className="flex shrink-0 items-center gap-1">
                        <form action={moveBannerSlideAction}>
                          <input type="hidden" name="id" value={s.id} />
                          <input type="hidden" name="dir" value="up" />
                          <button
                            type="submit"
                            disabled={i === 0}
                            aria-label="Monter l'image"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-ink-700 transition-colors hover:border-forest-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                        </form>
                        <form action={moveBannerSlideAction}>
                          <input type="hidden" name="id" value={s.id} />
                          <input type="hidden" name="dir" value="down" />
                          <button
                            type="submit"
                            disabled={i === b.slides.length - 1}
                            aria-label="Descendre l'image"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-ink-700 transition-colors hover:border-forest-700 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </form>
                        <form action={deleteBannerSlideAction}>
                          <input type="hidden" name="id" value={s.id} />
                          <button
                            type="submit"
                            aria-label="Supprimer l'image"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </span>
                    </li>
                  ))}
                  {!b.slides.length && (
                    <li className="rounded-sm border border-dashed border-sand-300 px-4 py-6 text-center text-sm text-ink-500">
                      Aucune image : la section affichera son image de repli.
                    </li>
                  )}
                </ul>

                <form action={addBannerSlideAction} className="rounded-sm border border-sand-200 p-4">
                  <input type="hidden" name="key" value={b.key} />
                  <p className="eyebrow mb-3 flex items-center gap-2 text-[0.58rem] text-forest-700">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden /> Ajouter une image
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="eyebrow text-[0.5rem] text-ink-700">Chemin ou URL *</span>
                      <input
                        name="url"
                        required
                        placeholder="/images/mon-image.jpg"
                        className="mt-1.5 w-full rounded-sm border border-sand-300 px-3 py-2 text-sm focus:border-gold-600 focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="eyebrow text-[0.5rem] text-ink-700">Légende</span>
                      <input
                        name="caption"
                        placeholder="Description de l'image"
                        className="mt-1.5 w-full rounded-sm border border-sand-300 px-3 py-2 text-sm focus:border-gold-600 focus:outline-none"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="eyebrow mt-3 rounded-full border border-forest-700 px-5 py-2.5 text-[0.58rem] text-forest-700 transition-colors hover:bg-forest-800 hover:text-gold-300"
                  >
                    Ajouter au carrousel
                  </button>
                </form>
              </div>
            </div>
          </section>
        ))}
      </div>

      <p className="mt-6 max-w-3xl text-[0.78rem] leading-relaxed text-ink-500">
        Les images sont servies depuis <code className="rounded bg-sand-200 px-1">public/images/</code>{" "}
        (chemin commençant par « / ») ou depuis une URL externe. Déposez de nouveaux fichiers dans ce
        dossier, puis indiquez leur chemin ci-dessus.
      </p>
    </Shell>
  );
}
