import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { deleteSermonAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { adminSermons } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gestion des prêches" };

const STATUS_LABEL: Record<string, string> = {
  published: "Publié",
  scheduled: "Programmé",
  draft: "Brouillon",
};

export default async function AdminSermonsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const list = await adminSermons();

  return (
    <Shell
      admin={admin}
      title="Prêches"
      subtitle={`${list.length} publication${list.length > 1 ? "s" : ""} · vidéo, audio ou lien YouTube`}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Notice searchParams={sp} basePath="/admin/preches" />
        <Link href="/admin/preches/multiple" className="ml-auto rounded-full border border-forest-700 px-5 py-2.5 text-sm text-forest-700">
          Ajouter plusieurs audios
        </Link>
        <Link
          href="/admin/preches/nouveau"
          className="eyebrow inline-flex items-center gap-2 rounded-full bg-forest-800 px-5 py-2.5 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> Nouveau prêche
        </Link>
      </div>

      <div className="overflow-hidden rounded-sm border border-sand-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-sand-200 bg-sand-50 text-left">
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Titre</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Prédicateur</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Thème</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Type</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">Date</th>
                <th className="eyebrow px-4 py-3 text-[0.55rem] text-ink-500">État</th>
                <th className="eyebrow px-4 py-3 text-right text-[0.55rem] text-ink-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {list.map((s) => (
                <tr key={s.id} className="transition-colors hover:bg-sand-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/preches/${s.id}`} className="font-medium text-forest-800 hover:text-gold-700">
                      {s.title}
                    </Link>
                    <span className="block text-[0.72rem] text-ink-500">/{s.slug}</span>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{s.preacherName || "—"}</td>
                  <td className="px-4 py-3 text-ink-700">{s.category || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="eyebrow rounded-full bg-sand-200 px-2.5 py-1 text-[0.5rem] text-ink-700">
                      {s.type === "audio" ? "Audio" : "Vidéo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-700">{formatDate(s.publishedAt)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`eyebrow rounded-full px-2.5 py-1 text-[0.5rem] ${
                        s.status === "published"
                          ? "bg-forest-100 text-forest-700"
                          : s.status === "scheduled"
                            ? "bg-gold-100 text-gold-700"
                            : "bg-sand-200 text-ink-500"
                      }`}
                    >
                      {STATUS_LABEL[s.status] || s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/preches/${s.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-3 py-1.5 text-[0.7rem] text-ink-700 transition-colors hover:border-forest-700 hover:text-forest-700"
                      >
                        <Pencil className="h-3 w-3" aria-hidden /> Modifier
                      </Link>
                      <form action={deleteSermonAction}>
                        <input type="hidden" name="id" value={s.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-3 py-1.5 text-[0.7rem] text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden /> Supprimer
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {!list.length && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-ink-500">
                    Aucun prêche.{" "}
                    <Link href="/admin/preches/nouveau" className="text-forest-700 underline">
                      Publier le premier
                    </Link>
                    .
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Shell>
  );
}
