import { Diaporama } from "@/components/site/Diaporama";
import { AudioPlayer, VideoPlayer } from "@/components/site/Players";

type Item = { id: number; kind: string; url: string; caption: string | null };

/** Audios en haut, puis photos en defile, puis videos. */
export function ArticleMedia({ items, title }: { items: Item[]; title: string }) {
  if (!items.some((m) => m.kind !== "pdf")) return null;
  const audios = items.filter((m) => m.kind === "audio");
  const photos = items.filter((m) => m.kind === "image");
  const videos = items.filter((m) => m.kind === "video");

  return (
    <div className="mx-auto mb-8 w-full max-w-2xl space-y-6">
      {audios.map((a) => (
        <AudioPlayer key={a.id} url={a.url} title={a.caption || title} />
      ))}
      {photos.length > 0 && <Diaporama photos={photos} />}
      {videos.map((v) => (
        <figure key={v.id}>
          <VideoPlayer url={v.url} title={v.caption || title} />
          {v.caption && <figcaption className="mt-2 text-sm text-ink-500">{v.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
