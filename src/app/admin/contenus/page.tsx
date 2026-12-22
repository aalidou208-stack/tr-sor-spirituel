import { BoutonConfirmer } from "@/components/admin/BoutonConfirmer";
import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { deleteArticleAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { adminArticles } from "@/lib/queries";
import { sectionLabel, type SectionKey } from "@/lib/sections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Articles et actualités" };

const TABS: Array<{ key: string; label: string }> = [
  { key: "", label: "Toutes les sections" },
  { key: "histoire", label: "Histoire" },
  { key: "mka", label: "MKA BF" },
  { key: "ansar", label: "Ansarullah BF" },
  { key: "actualites", label: "Actualités" },
];

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; section?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const section = sp.section && TABS.some((t) => t.key === sp.section) ? sp.section : "";
  const list = await adminArticles(section || undefined);

  return (
    <Shell
      admin={admin}
      title="Articles & actualités"
      subtitle={`${list.length} publication${list.length > 1 ? "s" : ""} · histoire, MKA BF, Ansarullah BF, actualités`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Notice searchParams={sp} basePath="/admin/contenus" />
        <Link
          href="/admin/contenus/nouveau"
          className="eyebrow ml-auto inline-flex items-center gap-2 rounded-full bg-forest-800 px-5 py-2.5 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> Nouvel article
        </Link>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key ? `/admin/contenus?section=${tab.key}` : "/admin/contenus"}
            className={`eyebrow rounded-full px-4 py-2 text-[0.58rem] transition-colors ${
              section === tab.key
                ? "bg-forest-800 text-gold-300"
                : "border border-sand-300 text-ink-700 hover:border-gold-600 hover:text-gold-700"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-sm border border-sand-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-sand-200 bg-sand-50 text-left">
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Titre</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Section</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Catégorie</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Date</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">État</th>
                <th className="eyebrow px-4 py-3 text-right text-[0.55rem] text-ink-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {list.map((a) => (
                <tr key={a.id} className="transition-colors hover:bg-sand-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/contenus/${a.id}`} className="font-medium text-forest-800 hover:text-gold-700">
                      {a.title}
                    </Link>
                    <span className="block text-[0.72rem] text-ink-500">/{a.slug}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="eyebrow rounded-full bg-sand-200 px-2.5 py-1 text-[0.5rem] text-ink-700">
                      {sectionLabel(a.section)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{a.category || "—"}</td>
                  <td className="px-4 py-3 text-ink-700">{formatDate(a.publishedAt)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`eyebrow rounded-full px-2.5 py-1 text-[0.5rem] ${
                        a.status === "published"
                          ? "bg-forest-100 text-forest-700"
                          : a.status === "scheduled"
                            ? "bg-gold-100 text-gold-700"
                            : "bg-sand-200 text-ink-500"
                      }`}
                    >
                      {a.status === "published" ? "Publié" : a.status === "scheduled" ? "Programmé" : "Brouillon"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/contenus/${a.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-3 py-1.5 text-[0.7rem] text-ink-700 transition-colors hover:border-forest-700 hover:text-forest-700"
                      >
                        <Pencil className="h-3 w-3" aria-hidden /> Modifier
                      </Link>
                      <form action={deleteArticleAction}>
                        <input type="hidden" name="id" value={a.id} />
                        <BoutonConfirmer message="Supprimer définitivement cet article et ses médias ?"
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-3 py-1.5 text-[0.7rem] text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden /> Supprimer
                        </BoutonConfirmer>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {!list.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-500">
                    Aucun article dans cette section.{" "}
                    <Link href="/admin/contenus/nouveau" className="text-forest-700 underline">
                      Créer le premier
                    </Link>
                    .
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="mt-4 text-[0.75rem] text-ink-500">
        Chaque article peut contenir un texte détaillé, une photographie principale, des
        photographies et des documents PDF (gérés depuis la rubrique Médias &amp; galeries).
      </p>
    </Shell>
  );
}
