import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowLeft, CalendarDays, FileText, FolderOpen } from "lucide-react";
import { db } from "@/db";
import { media } from "@/db/schema";
import { ArticleCard, Reveal } from "@/components/site/Cards";
import { ArticleMedia } from "@/components/site/ArticleMedia";
import { CommentSection } from "@/components/site/CommentSection";
import { Gallery } from "@/components/site/Gallery";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ShareButtons } from "@/components/site/ShareButtons";
import { formatDate } from "@/lib/format";
import { getSettings, listGallery, relatedArticles } from "@/lib/queries";
import { sectionLabel, type SectionConfig } from "@/lib/sections";
import type { Article } from "@/db/schema";

export async function ArticleView({
  article,
  config,
}: {
  article: Article;
  config: SectionConfig;
}) {
  const [related, attachments, gallery, settings] = await Promise.all([
    relatedArticles(article.section, article.id, 3),
    db
      .select()
      .from(media)
      .where(eq(media.articleId, article.id))
      .orderBy(media.sortOrder, media.id),
    listGallery(article.section),
    getSettings(),
  ]);

  const bodyParagraphs = (article.body || "").split(/\n{2,}/).filter((p) => p.trim().length);

  return (
    <article>
      {/* en-tête de lecture */}
      <header className="relative isolate overflow-hidden bg-forest-950">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.coverUrl || config.fallbackSlides[0]}
            alt=""
            aria-hidden
            className="h-full w-full object-cover opacity-45"
            loading="eager"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/85 to-forest-950/55" />
        </div>
        <div className="relative mx-auto max-w-none px-4 pb-12 pt-8 sm:px-6 lg:pb-16 lg:pt-12">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-[0.72rem] text-forest-100/75">
            <Link href="/" className="hover:text-gold-300">
              Accueil
            </Link>
            <span aria-hidden>/</span>
            <Link href={config.path} className="hover:text-gold-300">
              {config.label}
            </Link>
            <span aria-hidden>/</span>
            <span className="text-gold-300">{article.category || "Publication"}</span>
          </nav>

          <div className="mt-8 max-w-3xl">
            <span className="eyebrow text-[0.6rem] text-gold-300">
              {sectionLabel(article.section)} · {article.category || "Sans catégorie"}
            </span>
            <h1 className="mt-4 font-display text-[2.2rem] font-semibold leading-[1.1] text-white sm:text-5xl">
              {article.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.8rem] text-forest-100/80">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-3.5 w-3.5 text-gold-500" aria-hidden />
                <time dateTime={article.publishedAt?.toISOString()}>
                  {formatDate(article.publishedAt)}
                </time>
              </span>
              <span className="inline-flex items-center gap-2">
                <FolderOpen className="h-3.5 w-3.5 text-gold-500" aria-hidden />
                {article.category || "Rubrique générale"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* corps */}
      <div className="mx-auto grid max-w-none gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:py-16">
        <div className="mx-auto w-full min-w-0 max-w-3xl">
          <ArticleMedia items={attachments} title={article.title} />

          {article.excerpt && (
            <p className="mb-8 border-l-2 border-gold-600 pl-5 font-display text-xl italic leading-relaxed text-forest-800 sm:text-2xl">
              {article.excerpt}
            </p>
          )}

          <div className="prose-ts text-[1.02rem]">
            {bodyParagraphs.map((p, i) =>
              /^\d+\.\s/.test(p) || p.includes("\n") ? (
                <ol key={i} className="space-y-2">
                  {p.split("\n").filter(Boolean).map((line, j) => (
                    <li key={j}>{line.replace(/^\d+\.\s*/, "")}</li>
                  ))}
                </ol>
              ) : (
                <p key={i}>{p}</p>
              )
            )}
          </div>

          {attachments.some((d) => d.kind === "pdf") && (
            <section className="mt-10 rounded-sm border border-sand-200 bg-sand-100 p-5">
              <h2 className="eyebrow mb-4 text-[0.6rem] text-gold-700">Documents à télécharger</h2>
              <ul className="space-y-2">
                {attachments.filter((d) => d.kind === "pdf").map((d) => (
                  <li key={d.id}>
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-3 rounded-sm border border-sand-200 bg-white px-4 py-3 text-sm text-forest-800 transition-colors hover:border-gold-600"
                    >
                      <FileText className="h-4 w-4 text-gold-600" aria-hidden />
                      <span className="flex-1">{d.caption || d.url.split("/").pop()}</span>
                      <span className="eyebrow text-[0.55rem] text-ink-500">PDF</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10 border-t border-sand-200 pt-6">
            <ShareButtons title={article.title} />
          </div>

          <div className="mt-12">
            <CommentSection
              targetType="article"
              targetId={article.id}
              back={`${config.path}/${article.slug}`}
              enabled={settings.comments_enabled === "1"}
            />
          </div>
        </div>

        <aside className="lg:sticky lg:top-32 lg:self-start">
          <div className="rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="eyebrow text-[0.6rem] text-gold-700">Dans cette rubrique</h2>
            <ul className="mt-4 space-y-3 border-t border-sand-200 pt-4">
              {config.categories.slice(0, 7).map((cat) => (
                <li key={cat}>
                  <Link
                    href={`${config.path}?category=${encodeURIComponent(cat)}`}
                    className="block text-[0.85rem] leading-snug text-ink-700 transition-colors hover:text-gold-700"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={config.path}
              className="eyebrow mt-6 inline-flex items-center gap-2 border-t border-sand-200 pt-4 text-[0.58rem] text-forest-700 hover:text-gold-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Retour à {config.label}
            </Link>
          </div>
        </aside>
      </div>

      {/* galerie de la rubrique */}
      <section className="mx-auto max-w-none px-4 sm:px-6">
        <SectionHeading index="PH" eyebrow="Photographies" title="Galerie associée" />
        <Gallery items={gallery.filter((g) => g.articleId !== article.id).slice(0, 8).map((g) => ({ id: g.id, url: g.url, caption: g.caption }))} />
      </section>

      {/* publications similaires */}
      {related.length > 0 && (
        <section className="mx-auto max-w-none px-4 pt-14 sm:px-6">
          <SectionHeading
            index="SU"
            eyebrow="À lire également"
            title="Autres publications de la rubrique"
            href={config.path}
            linkLabel="Tout afficher"
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a, i) => (
              <Reveal key={a.id} delay={i * 0.06}>
                <ArticleCard
                  a={{
                    slug: a.slug,
                    title: a.title,
                    excerpt: a.excerpt,
                    coverUrl: a.coverUrl,
                    category: a.category,
                    publishedAt: a.publishedAt,
                  }}
                  href={config.path}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
