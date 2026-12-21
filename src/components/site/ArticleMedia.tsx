import { Gallery } from "@/components/site/Gallery";
import { AudioPlayer, VideoPlayer } from "@/components/site/Players";

type Item = { id: number; kind: string; url: string; caption: string | null };

/** Photos, audios et videos rattaches a un article. */
export function ArticleMedia({ items, title }: { items: Item[]; title: string }) {
  const videos = items.filter((m) => m.kind === "video");
  const audios = items.filter((m) => m.kind === "audio");
  const photos = items.filter((m) => m.kind === "image");

  return (
    <div className="mt-10 space-y-8">
      {videos.map((v) => (
        <figure key={v.id}>
          <VideoPlayer url={v.url} title={v.caption || title} />
          {v.caption && <figcaption className="mt-2 text-sm text-ink-500">{v.caption}</figcaption>}
        </figure>
      ))}
      {audios.map((a) => (
        <AudioPlayer key={a.id} url={a.url} title={a.caption || title} />
      ))}
      {photos.length > 0 && (
        <section>
          <h2 className="eyebrow mb-4 text-[0.6rem] text-gold-700">Photos</h2>
          <Gallery items={photos.map((p) => ({ id: p.id, url: p.url, caption: p.caption }))} />
        </section>
      )}
    </div>
  );
}
