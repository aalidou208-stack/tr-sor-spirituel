import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { savePreacherAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/db";
import { preachers } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Fiche prédicateur" };

const inputCls =
  "mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none";

export default async function AdminPreacherFormPage({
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

  let preacher: {
    id: number;
    fullName: string;
    slug: string;
    role: string | null;
    shortBio: string | null;
    biography: string | null;
    photoUrl: string | null;
    active: boolean;
  } | null = null;

  if (!isNew && Number.isFinite(numericId)) {
    const [row] = await db.select().from(preachers).where(eq(preachers.id, numericId)).limit(1);
    preacher = row ?? null;
    if (!row) {
      return (
        <Shell admin={admin} title="Prédicateur introuvable" subtitle="Ce profil n'existe pas.">
          <Link href="/admin/predicateurs" className="eyebrow text-[0.6rem] text-forest-700">
            ← Retour à la liste
          </Link>
        </Shell>
      );
    }
  }

  return (
    <Shell
      admin={admin}
      title={isNew ? "Nouveau prédicateur" : preacher?.fullName || "Prédicateur"}
      subtitle={isNew ? "Créer un profil de prédicateur" : `Modifier le profil · /${preacher?.slug}`}
    >
      <Notice searchParams={sp} basePath="/admin/predicateurs" />

      <Link
        href="/admin/predicateurs"
        className="eyebrow mb-5 inline-flex items-center gap-2 text-[0.58rem] text-forest-700 hover:text-gold-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Retour à la liste
      </Link>

      <form action={savePreacherAction} className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5 rounded-sm border border-sand-200 bg-white p-5">
          <input type="hidden" name="id" value={preacher?.id ?? 0} />

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Nom complet *</span>
            <input
              name="fullName"
              required
              defaultValue={preacher?.fullName || ""}
              placeholder="Nom et prénom du prédicateur"
              className={inputCls}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Identifiant (URL)</span>
              <input
                name="slug"
                defaultValue={preacher?.slug || ""}
                placeholder="généré automatiquement"
                className={inputCls}
              />
              <span className="mt-1 block text-[0.7rem] text-ink-500">
                Laissez vide pour générer depuis le nom.
              </span>
            </label>
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Fonction / région</span>
              <input
                name="role"
                defaultValue={preacher?.role || ""}
                placeholder="Prédicateur · Ouagadougou"
                className={inputCls}
              />
            </label>
          </div>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Petite biographie (carte)</span>
            <textarea
              name="shortBio"
              rows={3}
              defaultValue={preacher?.shortBio || ""}
              placeholder="Deux ou trois phrases affichées sur la carte du prédicateur."
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Biographie complète (page personnelle)</span>
            <textarea
              name="biography"
              rows={9}
              defaultValue={preacher?.biography || ""}
              placeholder="Parcours, thèmes enseignés, publications…"
              className={inputCls}
            />
          </label>
        </div>

        <div className="space-y-5">
          <div className="rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="eyebrow text-[0.58rem] text-gold-700">Photographie</h2>
            <label className="mt-4 block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Chemin ou URL de l'image</span>
              <input
                name="photoUrl"
                defaultValue={preacher?.photoUrl || ""}
                placeholder="/images/predicateur.jpg"
                className={inputCls}
              />
            </label>
            <div className="mt-4 aspect-[4/5] w-full overflow-hidden rounded-sm border border-dashed border-sand-300 bg-sand-100">
              {preacher?.photoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={preacher.photoUrl} alt="" className="h-full w-full object-cover object-top" />
              ) : (
                <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-center">
                  <span className="font-display text-4xl text-ink-300">
                    {(preacher?.fullName || "Nouveau")
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </span>
                  <span className="eyebrow text-[0.5rem] text-ink-500">Aucune photographie</span>
                </span>
              )}
            </div>
            <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-500">
              Emplacement prévu pour la photographie réelle : déposez le fichier dans{" "}
              <code className="rounded bg-sand-200 px-1">public/images/</code> puis indiquez son chemin.
            </p>
          </div>

          <div className="rounded-sm border border-sand-200 bg-white p-5">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                name="active"
                defaultChecked={preacher?.active ?? true}
                className="h-4 w-4 accent-[#0b3b2e]"
              />
              <span className="text-sm text-ink-700">Profil visible sur le site</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="eyebrow rounded-full bg-forest-800 px-6 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
            >
              Enregistrer
            </button>
            <Link
              href="/admin/predicateurs"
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
