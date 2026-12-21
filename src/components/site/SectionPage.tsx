import Link from "next/link";
import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { media } from "@/db/schema";
import { ArticleMedia } from "@/components/site/ArticleMedia";
import { ChevronRight } from "lucide-react";
import { Banner } from "@/components/site/Banner";
import { ArticleCard, Reveal } from "@/components/site/Cards";
import { Gallery } from "@/components/site/Gallery";
import { Pagination } from "@/components/site/Pagination";
import { SectionHeading } from "@/components/site/SectionHeading";
import { getBanner, listArticles, listGallery } from "@/lib/queries";
import type { SectionConfig } from "@/lib/sections";

/** Page d'une section autonome : bannière propre, filtres, articles, galerie. */
export async function SectionPage({
  config,
  searchParams,
}: {
  config: SectionConfig;
  searchParams: Promise<{ category?: string; page?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const category = sp.category || "";
  const page = Number(sp.page || 1);

  const [banner, list, gallery] = await Promise.all([
    getBanner(config.key),
    listArticles({ section: config.key, category: category || undefined, page }),
    listGallery(config.key),
  ]);

  // Photos, audios et videos des articles affiches.
  const ids = list.items.map((a) => a.id);
  const medias = ids.length
    ? await db.select().from(media).where(inArray(media.articleId, ids)).orderBy(media.sortOrder, media.id)
    : [];

  const active = banner ?? {
    key: config.key,
    title: config.title,
    subtitle: config.description,
    ctaLabel: "Voir les publications",
    ctaHref: "#publications",
    intervalMs: 6000,
    active: true,
    slides: config.fallbackSlides.map((url, i) => ({ id: i + 1, url, caption: null })),
  };

  const buildHref = (cat: string) => {
    const params = new URLSearchParams();
    if (cat) params.set("category", cat);
    const qs = params.toString();
    return qs ? `${config.path}?${qs}` : config.path;
  };

  return (
    <>
      <Banner data={active} eyebrow={config.eyebrow} fallbackSlides={active.slides} />

      <div className="mx-auto max-w-none px-4 pt-6 sm:px-6">
        <nav aria-label="Fil d'Ariane" className="flex items-center gap-2 text-[0.72rem] text-ink-500">
          <Link href="/" className="hover:text-forest-700">
            Accueil
          </Link>
          <ChevronRight className="h-3 w-3 text-ink-300" />
          <span className="text-forest-700">{config.label}</span>
        </nav>
      </div>

      <section id="categories" className="mx-auto max-w-none px-4 pt-10 sm:px-6">
        <div className="flex flex-col gap-5 border-t border-sand-300 pt-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <span className="eyebrow flex items-center gap-3 text-gold-700">
              <span className="h-px w-6 bg-gold-600" aria-hidden />
              {config.eyebrow}
            </span>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-forest-800 sm:text-[2.5rem]">
              {config.title}
            </h1>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-500">{config.description}</p>
          </div>
        </div>

        {/* filtres par catégorie */}
        <div className="mt-7 flex flex-wrap items-center gap-2">
          <Link
            href={buildHref("")}
            className={`eyebrow rounded-full px-4 py-2 text-[0.6rem] transition-colors ${
              !category
                ? "bg-forest-800 text-gold-300"
                : "border border-sand-300 text-ink-700 hover:border-gold-600 hover:text-gold-700"
            }`}
          >
            Toutes
          </Link>
          {config.categories.map((cat) => (
            <Link
              key={cat}
              href={buildHref(cat)}
              className={`eyebrow rounded-full px-4 py-2 text-[0.6rem] transition-colors ${
                category === cat
                  ? "bg-forest-800 text-gold-300"
                  : "border border-sand-300 text-ink-700 hover:border-gold-600 hover:text-gold-700"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      <section id="publications" className="mx-auto max-w-none px-4 pt-10 sm:px-6">
        <SectionHeading
          index={String(list.total).padStart(2, "0")}
          eyebrow="Publications"
          title={category || "Toutes les publications"}
          description={`${list.total} publication${list.total > 1 ? "s" : ""} dans cette rubrique.`}
        />
        {list.items.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.items.map((a, i) => (
              <Reveal key={a.id} delay={(i % 3) * 0.06}>
                <div>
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
                {medias.some((m) => m.articleId === a.id && m.kind !== "pdf") && (
                  <div className="[&>div]:mt-3">
                    <ArticleMedia items={medias.filter((m) => m.articleId === a.id)} title={a.title} />
                  </div>
                )}
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-14 text-center">
            <p className="font-display text-2xl text-forest-800">Aucune publication</p>
            <p className="mt-2 text-sm text-ink-500">
              Aucun contenu ne correspond à ce filtre pour le moment.
            </p>
            <Link
              href={config.path}
              className="eyebrow mt-5 inline-block rounded-full border border-forest-700 px-5 py-2.5 text-[0.6rem] text-forest-700 hover:bg-forest-800 hover:text-gold-300"
            >
              Réinitialiser le filtre
            </Link>
          </div>
        )}
        <Pagination
          page={list.page}
          pages={list.pages}
          basePath={config.path}
          params={{ category: category || undefined }}
        />
      </section>

      {config.gallery && (
        <section className="mx-auto max-w-none px-4 pt-16 sm:px-6 lg:pt-20">
          <SectionHeading
            index="GAL"
            eyebrow="Galerie photographique"
            title="Photographies de la rubrique"
            description="Cliquez sur une image pour l'afficher en grand."
          />
          <Gallery
            items={gallery.map((g) => ({ id: g.id, url: g.url, caption: g.caption }))}
            emptyLabel="Aucune photographie publiée dans cette rubrique pour l'instant."
          />
        </section>
      )}
    </>
  );
}
