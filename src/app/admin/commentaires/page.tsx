import { BoutonConfirmer } from "@/components/admin/BoutonConfirmer";
import type { Metadata } from "next";
import Link from "next/link";
import { Check, Trash2, Undo2 } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { moderateCommentAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { adminComments } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Modération des commentaires" };

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const list = await adminComments();
  const pending = list.filter((c) => c.status === "pending");
  const approved = list.filter((c) => c.status === "approved");

  const render = (c: (typeof list)[number], isPending: boolean) => (
    <li key={c.id} className="rounded-sm border border-sand-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-lg font-semibold text-forest-800">{c.author}</p>
          <p className="text-[0.72rem] text-ink-500">
            {c.targetType === "article" ? "Article" : "Prêche"} #{c.targetId} ·{" "}
            {formatDate(c.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isPending && (
            <form action={moderateCommentAction}>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="action" value="approve" />
              <button
                type="submit"
                className="eyebrow inline-flex items-center gap-1.5 rounded-full bg-forest-800 px-4 py-2 text-[0.55rem] text-gold-300 hover:bg-forest-700"
              >
                <Check className="h-3 w-3" aria-hidden /> Publier
              </button>
            </form>
          )}
          {!isPending && (
            <form action={moderateCommentAction}>
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="action" value="pending" />
              <button
                type="submit"
                className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-4 py-2 text-[0.55rem] text-ink-700 hover:border-forest-700"
              >
                <Undo2 className="h-3 w-3" aria-hidden /> Retirer
              </button>
            </form>
          )}
          <form action={moderateCommentAction}>
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="action" value="delete" />
            <BoutonConfirmer message="Supprimer définitivement ce commentaire ?"
              type="submit"
              className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-4 py-2 text-[0.55rem] text-red-700 hover:border-red-400 hover:bg-red-50"
            >
              <Trash2 className="h-3 w-3" aria-hidden /> Supprimer
            </BoutonConfirmer>
          </form>
        </div>
      </div>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">{c.content}</p>
    </li>
  );

  return (
    <Shell
      admin={admin}
      title="Commentaires"
      subtitle={`${pending.length} en attente · ${approved.length} publiés`}
    >
      <Notice searchParams={sp} basePath="/admin/commentaires" />

      <div className="grid gap-6 xl:grid-cols-2">
        <section>
          <h2 className="mb-4 border-t border-sand-300 pt-4 font-display text-2xl font-semibold text-forest-800">
            En attente de modération ({pending.length})
          </h2>
          <ul className="space-y-3">
            {pending.map((c) => render(c, true))}
            {!pending.length && (
              <li className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-5 py-8 text-center text-sm text-ink-500">
                Aucun commentaire en attente.
              </li>
            )}
          </ul>
        </section>

        <section>
          <h2 className="mb-4 border-t border-sand-300 pt-4 font-display text-2xl font-semibold text-forest-800">
            Publiés ({approved.length})
          </h2>
          <ul className="space-y-3">
            {approved.map((c) => render(c, false))}
            {!approved.length && (
              <li className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-5 py-8 text-center text-sm text-ink-500">
                Aucun commentaire publié.
              </li>
            )}
          </ul>
        </section>
      </div>

      <p className="mt-6 text-[0.78rem] leading-relaxed text-ink-500">
        Les commentaires sont désactivés par défaut. Activez-les dans{" "}
        <Link href="/admin/parametres" className="text-forest-700 underline">
          Paramètres du site
        </Link>
        .
      </p>
    </Shell>
  );
}
