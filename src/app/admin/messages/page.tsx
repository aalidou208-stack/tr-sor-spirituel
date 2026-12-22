import { BoutonConfirmer } from "@/components/admin/BoutonConfirmer";
import type { Metadata } from "next";
import { Mail, MailOpen, Trash2 } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { toggleMessageAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { adminMessages } from "@/lib/queries";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Messages reçus" };

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const list = await adminMessages();
  const unread = list.filter((m) => !m.read).length;

  return (
    <Shell
      admin={admin}
      title="Messages reçus"
      subtitle={`${list.length} message${list.length > 1 ? "s" : ""} · ${unread} non lu${unread > 1 ? "s" : ""}`}
    >
      <Notice searchParams={sp} basePath="/admin/messages" />

      <div className="space-y-4">
        {list.map((m) => (
          <article
            key={m.id}
            className={`rounded-sm border bg-white p-5 transition-colors ${
              m.read ? "border-sand-200" : "border-gold-600/60"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-xl font-semibold text-forest-800">{m.name}</h2>
                  {!m.read && (
                    <span className="eyebrow rounded-full bg-gold-100 px-2.5 py-1 text-[0.5rem] text-gold-700">
                      Nouveau
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[0.8rem] text-ink-500">
                  <a href={`mailto:${m.email}`} className="text-forest-700 hover:text-gold-700">
                    {m.email}
                  </a>
                  {m.phone && <> · {m.phone}</>} · {formatDateTime(m.createdAt)}
                </p>
                {m.subject && (
                  <p className="mt-2 text-sm font-medium text-ink-900">Objet : {m.subject}</p>
                )}
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(
                    `Re : ${m.subject || "Votre message sur TRESORSPIRITUEL"}`
                  )}`}
                  className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-4 py-2 text-[0.58rem] text-forest-700 transition-colors hover:border-forest-700 hover:bg-forest-800 hover:text-gold-300"
                >
                  <Mail className="h-3 w-3" aria-hidden /> Répondre
                </a>
                <form action={toggleMessageAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="action" value="toggle" />
                  <button
                    type="submit"
                    className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-4 py-2 text-[0.58rem] text-ink-700 transition-colors hover:border-forest-700"
                  >
                    <MailOpen className="h-3 w-3" aria-hidden />
                    {m.read ? "Marquer non lu" : "Marquer lu"}
                  </button>
                </form>
                <form action={toggleMessageAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="action" value="delete" />
                  <BoutonConfirmer message="Supprimer définitivement ce message ?"
                    type="submit"
                    className="eyebrow inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-4 py-2 text-[0.58rem] text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden /> Supprimer
                  </BoutonConfirmer>
                </form>
              </div>
            </div>

            <p className="mt-4 whitespace-pre-line border-t border-sand-200 pt-4 text-sm leading-relaxed text-ink-700">
              {m.body}
            </p>
          </article>
        ))}

        {!list.length && (
          <div className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-16 text-center">
            <p className="font-display text-2xl text-forest-800">Aucun message</p>
            <p className="mt-2 text-sm text-ink-500">
              Les messages envoyés depuis le formulaire de contact apparaîtront ici.
            </p>
          </div>
        )}
      </div>
    </Shell>
  );
}
