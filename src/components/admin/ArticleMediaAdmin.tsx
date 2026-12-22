import { BoutonConfirmer } from "@/components/admin/BoutonConfirmer";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { DriveUploadField } from "@/components/admin/DriveUploadField";
import { addArticleMediaAction, deleteArticleMediaAction } from "@/lib/article-media-actions";

const TYPES = [
  { kind: "image", titre: "Ajouter une photo", accept: "image/*", as: "image", aide: "Lien ou envoi d'une photo" },
  { kind: "audio", titre: "Ajouter un audio", accept: "audio/*", as: "preview", aide: "Lien ou envoi d'un audio" },
  { kind: "video", titre: "Ajouter une vidéo", accept: "video/*", as: "preview", aide: "Lien YouTube ou envoi d'une vidéo" },
] as const;

const NOMS: Record<string, string> = { image: "Photo", audio: "Audio", video: "Vidéo", pdf: "PDF" };

export async function ArticleMediaAdmin({ articleId }: { articleId: number }) {
  const items = await db.select().from(media).where(eq(media.articleId, articleId)).orderBy(media.sortOrder, media.id);

  return (
    <section className="mt-8 space-y-5">
      <h2 className="font-display text-2xl font-semibold text-forest-800">Photos, audios et vidéos</h2>

      <p className="rounded-sm bg-sand-100 px-4 py-3 text-sm">
        <strong>{items.length}</strong> fichier(s) rattaché(s) à cet article. Un fichier envoyé est ajouté
        automatiquement. Pour un lien collé, cliquez sur « Ajouter à l'article ».
      </p>

      <div className="grid gap-5 lg:grid-cols-3">
        {TYPES.map((t) => (
          <form
            key={`${t.kind}-${items.length}`}
            action={addArticleMediaAction}
            className="space-y-3 rounded-sm border border-sand-200 bg-white p-5"
          >
            <input type="hidden" name="articleId" value={articleId} />
            <input type="hidden" name="kind" value={t.kind} />
            <h3 className="eyebrow text-[0.58rem] text-gold-700">{t.titre}</h3>
            <DriveUploadField name="url" label={t.aide} accept={t.accept} as={t.as} placeholder="https://…" required autoSubmit />
            <input
              name="caption"
              placeholder="Légende ou titre (facultatif)"
              className="w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm"
            />
            <button type="submit" className="eyebrow rounded-full bg-forest-800 px-5 py-2.5 text-[0.6rem] text-gold-300">
              Ajouter à l'article
            </button>
          </form>
        ))}
      </div>

      {items.length > 0 && (
        <ul className="divide-y divide-sand-200 rounded-sm border border-sand-200 bg-white">
          {items.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <span className="eyebrow text-[0.55rem] text-gold-700">{NOMS[m.kind] || m.kind}</span>
              {m.kind === "image" && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.url} alt="" className="h-12 w-12 rounded-sm object-cover" />
              )}
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate underline">
                {m.caption || m.url}
              </a>
              <form action={deleteArticleMediaAction}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="articleId" value={articleId} />
                <BoutonConfirmer message="Supprimer définitivement ce fichier ?" type="submit" className="text-xs text-red-700">
                  Supprimer
                </BoutonConfirmer>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
