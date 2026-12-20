import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUp, FileText, Film, Trash2 } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { addMediaAction, deleteMediaAction, moveMediaAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { adminMedia } from "@/lib/queries";
import { formatDate } from "@/lib/format";
import { sectionLabel } from "@/lib/sections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Médias et galeries" };

const SECTIONS_OPTIONS = [
  { key: "histoire", label: "Histoire" },
  { key: "mka", label: "MKA BF" },
  { key: "ansar", label: "Ansarullah BF" },
  { key: "actualites", label: "Actualités" },
  { key: "predicateur", label: "Prédicateurs" },
];

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; section?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const section = sp.section && SECTIONS_OPTIONS.some((s) => s.key === sp.section) ? sp.section : undefined;
  const list = await adminMedia(section);

  return (
    <Shell
      admin={admin}
      title="Médias & galeries"
      subtitle="Photographies de galerie, images d'illustration et documents PDF."
    >
      <Notice searchParams={sp} basePath="/admin/medias" />

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        {/* formulaire d'ajout */}
        <form action={addMediaAction} className="h-fit space-y-4 rounded-sm border border-sand-200 bg-white p-5">
          <h2 className="font-display text-xl font-semibold text-forest-800">Ajouter un média</h2>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Section *</span>
            <select
              name="section"
              defaultValue={section || "histoire"}
              className="mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
            >
              {SECTIONS_OPTIONS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Type *</span>
            <select
              name="kind"
              defaultValue="image"
              className="mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
            >
              <option value="image">Photographie (galerie)</option>
              <option value="pdf">Document PDF (pièce jointe d'article)</option>
              <option value="video">Vidéo</option>
            </select>
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Chemin ou URL *</span>
            <input
              name="url"
              required
              placeholder="/images/photo.jpg ou /documents/…pdf"
              className="mt-1.5 w-full rounded-sm border border-sand-300 px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Légende</span>
            <input
              name="caption"
              placeholder="Description de l'élément"
              className="mt-1.5 w-full rounded-sm border border-sand-300 px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
            />
          </label>

          <p className="text-[0.72rem] leading-relaxed text-ink-500">
            Pour rattacher un PDF à un article, notez l'identifiant de l'article (affiché dans son
            URL d'édition) et renseignez-le depuis la fiche de l'article.
          </p>

          <button
            type="submit"
            className="eyebrow w-full rounded-full bg-forest-800 px-6 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
          >
            Ajouter
          </button>
        </form>

        {/* liste */}
        <div>
          <div className="mb-4 flex flex-wrap gap-2">
            <Link
              href="/admin/medias"
              className={`eyebrow rounded-full px-4 py-2 text-[0.58rem] transition-colors ${
                !section ? "bg-forest-800 text-gold-300" : "border border-sand-300 text-ink-700 hover:border-gold-600"
              }`}
            >
              Toutes les sections
            </Link>
            {SECTIONS_OPTIONS.map((s) => (
              <Link
                key={s.key}
                href={`/admin/medias?section=${s.key}`}
                className={`eyebrow rounded-full px-4 py-2 text-[0.58rem] transition-colors ${
                  section === s.key
                    ? "bg-forest-800 text-gold-300"
                    : "border border-sand-300 text-ink-700 hover:border-gold-600"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 2xl:grid-cols-4">
            {list.map((m, i) => (
              <div key={m.id} className="overflow-hidden rounded-sm border border-sand-200 bg-white">
                <div className="relative aspect-[4/3] bg-forest-900">
                  {m.kind === "image" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={m.url} alt={m.caption || ""} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-gold-500">
                      {m.kind === "pdf" ? <FileText className="h-7 w-7" /> : <Film className="h-7 w-7" />}
                      <span className="eyebrow text-[0.5rem] text-forest-100/70">{m.kind}</span>
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-sm text-ink-900">{m.caption || m.url.split("/").pop()}</p>
                  <p className="mt-0.5 truncate text-[0.7rem] text-ink-500">
                    {sectionLabel(m.section || "")} · {formatDate(m.createdAt)}
                  </p>
                  <div className="mt-3 flex items-center gap-1.5">
                    <form action={moveMediaAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="dir" value="up" />
                      <button
                        type="submit"
                        disabled={i === 0}
                        aria-label="Remonter"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-ink-700 hover:border-forest-700 disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                    </form>
                    <form action={moveMediaAction}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="dir" value="down" />
                      <button
                        type="submit"
                        disabled={i === list.length - 1}
                        aria-label="Descendre"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-ink-700 hover:border-forest-700 disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </form>
                    <form action={deleteMediaAction} className="ml-auto">
                      <input type="hidden" name="id" value={m.id} />
                      <button
                        type="submit"
                        aria-label="Supprimer"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 text-red-700 hover:border-red-400 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ))}
            {!list.length && (
              <p className="col-span-full rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-12 text-center text-sm text-ink-500">
                Aucun média dans cette section. Ajoutez une photographie ou un document depuis le
                formulaire.
              </p>
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
