import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { submitCommentAction } from "@/lib/actions";
import { formatDate } from "@/lib/format";

export async function CommentSection({
  targetType,
  targetId,
  back,
  enabled,
}: {
  targetType: "sermon" | "article";
  targetId: number;
  back: string;
  enabled: boolean;
}) {
  const rows = enabled
    ? await db
        .select()
        .from(comments)
        .where(
          and(
            eq(comments.targetType, targetType),
            eq(comments.targetId, targetId),
            eq(comments.status, "approved")
          )
        )
        .orderBy(desc(comments.createdAt))
        .limit(50)
    : [];

  return (
    <section aria-label="Commentaires">
      <h2 className="eyebrow border-t border-sand-200 pt-6 text-[0.62rem] text-gold-700">
        Commentaires {rows.length > 0 && `(${rows.length})`}
      </h2>

      {!enabled ? (
        <p className="mt-4 rounded-sm border border-dashed border-sand-300 bg-sand-100 px-5 py-6 text-sm text-ink-500">
          Les commentaires sont désactivés sur ce site pour le moment.
        </p>
      ) : (
        <>
          <ul className="mt-5 space-y-4">
            {rows.map((c) => (
              <li key={c.id} className="rounded-sm border border-sand-200 bg-white p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-lg font-semibold text-forest-800">{c.author}</span>
                  <time className="text-[0.7rem] text-ink-500" dateTime={c.createdAt.toISOString()}>
                    {formatDate(c.createdAt)}
                  </time>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{c.content}</p>
              </li>
            ))}
            {!rows.length && (
              <li className="text-sm text-ink-500">Aucun commentaire publié pour l'instant.</li>
            )}
          </ul>

          <form action={submitCommentAction} className="mt-6 rounded-sm border border-sand-200 bg-sand-100 p-5">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <input type="hidden" name="targetType" value={targetType} />
            <input type="hidden" name="targetId" value={targetId} />
            <input type="hidden" name="back" value={back} />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow text-[0.58rem] text-ink-700">Votre nom *</span>
                <input
                  name="author"
                  required
                  maxLength={160}
                  className="mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow text-[0.58rem] text-ink-700">Votre commentaire *</span>
                <textarea
                  name="content"
                  required
                  rows={3}
                  maxLength={2000}
                  className="mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
                />
              </label>
            </div>
            <p className="mt-2 text-[0.72rem] text-ink-500">
              Les commentaires sont relus par l'administration avant publication.
            </p>
            <button
              type="submit"
              className="eyebrow mt-4 rounded-full bg-forest-800 px-5 py-2.5 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
            >
              Envoyer le commentaire
            </button>
          </form>
        </>
      )}
    </section>
  );
}
