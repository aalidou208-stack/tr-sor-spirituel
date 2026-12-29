import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Eye, Headphones, MapPin, Play, User } from "lucide-react";
import { AudioPlayer, VideoPlayer } from "@/components/site/Players";
import { CommentSection } from "@/components/site/CommentSection";
import { Reveal, SermonCard, type SermonCardData } from "@/components/site/Cards";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ShareButtons } from "@/components/site/ShareButtons";
import { formatDate } from "@/lib/format";
import { getSermon, getSettings, incrementViews, relatedSermons } from "@/lib/queries";
import { peutVoir } from "@/lib/visibilite";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const sermon = await getSermon(slug);
  if (!sermon) return null;
  return (await peutVoir(sermon)) ? sermon : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const sermon = await load(slug);
  if (!sermon) return { title: "Prêche introuvable" };
  const desc =
    sermon.summary ||
    `${sermon.title}${sermon.preacherName ? ` — par ${sermon.preacherName}` : ""}${sermon.category ? ` (${sermon.category})` : ""} sur TRESORSPIRITUEL.`;
  return {
    title: sermon.title,
    description: desc,
    alternates: {
      canonical: `/preches/${sermon.slug}`,
    },
    openGraph: {
      title: sermon.title,
      description: desc,
      images: sermon.coverUrl ? [sermon.coverUrl] : ["/og-image.jpg"],
      type: "article",
    },
  };
}

export default async function SermonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sermon = await load(slug);
  if (!sermon) notFound();

  const [related, settings] = await Promise.all([
    relatedSermons(sermon, 3),
    getSettings(),
  ]);
  await incrementViews(sermon.id);

  const isAudio = sermon.type === "audio";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://tr-sor-spirituel.vercel.app"
  ).replace(/\/$/, "");
  const pageUrl = `${siteUrl}/preches/${sermon.slug}`;
  const sermonJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": isAudio ? "AudioObject" : "VideoObject",
        name: sermon.title,
        description:
          sermon.summary ||
          `${sermon.title}${sermon.preacherName ? ` par ${sermon.preacherName}` : ""}`,
        url: pageUrl,
        thumbnailUrl: sermon.coverUrl || `${siteUrl}/og-image.jpg`,
        inLanguage: "fr",
        ...(sermon.publishedAt ? { uploadDate: sermon.publishedAt.toISOString() } : {}),
        ...(sermon.preacherName
          ? { author: { "@type": "Person", name: sermon.preacherName } }
          : {}),
        publisher: { "@type": "Organization", name: "TRESORSPIRITUEL", url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Prêches", item: `${siteUrl}/preches` },
          { "@type": "ListItem", position: 3, name: sermon.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sermonJsonLd) }}
      />
      <header className="bg-forest-900">
        <div className="mx-auto max-w-none px-4 pb-8 pt-8 sm:px-6 lg:pb-10 lg:pt-12">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-[0.72rem] text-forest-100/75">
            <Link href="/" className="hover:text-gold-300">
              Accueil
            </Link>
            <span aria-hidden>/</span>
            <Link href="/preches" className="hover:text-gold-300">
              Prêches
            </Link>
            <span aria-hidden>/</span>
            <span className="text-gold-300">{sermon.category || "Enseignement"}</span>
          </nav>

          <div className="mt-7 max-w-3xl">
            <span className="eyebrow inline-flex items-center gap-2 rounded-full bg-gold-600 px-3 py-1.5 text-[0.55rem] text-forest-950">
              {isAudio ? <Headphones className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {isAudio ? "Audio" : "Vidéo"}
              {sermon.category ? ` · ${sermon.category}` : ""}
            </span>
            <h1 className="mt-4 font-display text-[2.1rem] font-semibold leading-[1.1] text-white sm:text-5xl">
              {sermon.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.8rem] text-forest-100/85">
              {sermon.preacherName && (
                <span className="inline-flex items-center gap-2">
                  <User className="h-3.5 w-3.5 text-gold-500" aria-hidden />
                  {sermon.preacherSlug ? (
                    <Link href={`/predicateurs/${sermon.preacherSlug}`} className="underline-offset-4 hover:text-gold-300 hover:underline">
                      {sermon.preacherName}
                    </Link>
                  ) : (
                    sermon.preacherName
                  )}
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-gold-500" aria-hidden />
                <time dateTime={sermon.publishedAt?.toISOString()}>{formatDate(sermon.publishedAt)}</time>
              </span>
              {sermon.place && (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-gold-500" aria-hidden />
                  {sermon.place}
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                <Eye className="h-3.5 w-3.5 text-gold-500" aria-hidden />
                {sermon.views} consultation{sermon.views > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-none gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-14">
        <div className="min-w-0">
          {isAudio ? <AudioPlayer url={sermon.audioUrl} title={sermon.title} poster={sermon.coverUrl} /> : (
            <VideoPlayer url={sermon.videoUrl} poster={sermon.coverUrl} title={sermon.title} />
          )}

          {!isAudio && sermon.audioUrl && (
            <div className="mt-5">
              <AudioPlayer url={sermon.audioUrl} title={`${sermon.title} (version audio)`} />
            </div>
          )}

          {sermon.summary && (
            <p className="mt-8 border-l-2 border-gold-600 pl-5 font-display text-xl italic leading-relaxed text-forest-800 sm:text-2xl">
              {sermon.summary}
            </p>
          )}

          <div className="prose-ts mt-6 text-[1.02rem]">
            {(sermon.body || "").split(/\n{2,}/).filter(Boolean).map((p, i) => (
              <p key={i}>{p.split(/\*\*([^*]+)\*\*/).map((t, j) => (j % 2 ? <strong key={j}>{t}</strong> : t))}</p>
            ))}
            {!sermon.body && <p className="text-ink-500">Description à compléter par l'administration.</p>}
          </div>

          <div className="mt-8 border-t border-sand-200 pt-6">
            <ShareButtons title={sermon.title} />
          </div>

          <div className="mt-12">
            <CommentSection
              targetType="sermon"
              targetId={sermon.id}
              back={`/preches/${sermon.slug}`}
              enabled={settings.comments_enabled === "1"}
            />
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
          {sermon.preacherName && (
            <div className="rounded-sm border border-sand-200 bg-white p-5">
              <span className="eyebrow text-[0.58rem] text-gold-700">Le prédicateur</span>
              <p className="mt-3 font-display text-2xl font-semibold text-forest-800">
                {sermon.preacherSlug ? (
                  <Link href={`/predicateurs/${sermon.preacherSlug}`} className="hover:text-gold-700">
                    {sermon.preacherName}
                  </Link>
                ) : (
                  sermon.preacherName
                )}
              </p>
              {sermon.preacherBio && (
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{sermon.preacherBio}</p>
              )}
              {sermon.preacherSlug && (
                <Link
                  href={`/predicateurs/${sermon.preacherSlug}`}
                  className="eyebrow mt-4 inline-block text-[0.58rem] text-forest-700 hover:text-gold-700"
                >
                  Voir tous ses prêches →
                </Link>
              )}
            </div>
          )}

          <div className="rounded-sm border border-sand-200 bg-sand-100 p-5">
            <span className="eyebrow text-[0.58rem] text-gold-700">Fiche</span>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-3 border-b border-sand-200 pb-2">
                <dt className="text-ink-500">Type</dt>
                <dd className="font-medium text-forest-800">{isAudio ? "Audio" : "Vidéo"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-sand-200 pb-2">
                <dt className="text-ink-500">Thème</dt>
                <dd className="text-right font-medium text-forest-800">{sermon.category || "—"}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-sand-200 pb-2">
                <dt className="text-ink-500">Date</dt>
                <dd className="font-medium text-forest-800">{formatDate(sermon.publishedAt)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Lieu</dt>
                <dd className="text-right font-medium text-forest-800">{sermon.place || "—"}</dd>
              </div>
            </dl>
            <Link
              href="/preches"
              className="eyebrow mt-5 block border-t border-sand-300 pt-4 text-[0.58rem] text-forest-700 hover:text-gold-700"
            >
              ← Retour aux prêches
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-none px-4 pb-6 sm:px-6">
          <SectionHeading
            index="SU"
            eyebrow="Ensuite"
            title="Autres enseignements similaires"
            href="/preches"
            linkLabel="Tous les prêches"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.06}>
                <SermonCard s={s as unknown as SermonCardData} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
