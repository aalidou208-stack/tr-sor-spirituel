import Link from "next/link";
import { ArrowRight, BookOpen, CalendarClock, Download, Landmark, Users } from "lucide-react";
import { Banner } from "@/components/site/Banner";
import {
  ArticleCard,
  PreacherCard,
  Reveal,
  SermonCard,
  type PreacherCardData,
  type SermonCardData,
} from "@/components/site/Cards";
import { SectionHeading } from "@/components/site/SectionHeading";
import { formatDate } from "@/lib/format";
import {
  getBanner,
  listArticles,
  listPreachers,
  listSermons,
  type SermonRow,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const sectionPath = (s: string) =>
  s === "histoire" ? "/histoire" : s === "mka" ? "/mka" : s === "ansar" ? "/ansarullah" : "/actualites";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const page = Math.max(1, Math.floor(Number((await searchParams).p)) || 1);
  const [homeBanner, mkaBanner, ansarBanner, preachers, sermons, histoire, actualites] =
    await Promise.all([
      getBanner("home"),
      getBanner("mka"),
      getBanner("ansar"),
      listPreachers(),
      listSermons({ page, perPage: 6 }),
      listArticles({ section: "histoire", page: 1 }),
      listArticles({ section: "actualites", page: 1 }),
    ]);

  const latest = sermons.items;
  const featuredArticle = histoire.items[0];
  const sideArticles = histoire.items.slice(1, 4);

  return (
    <>
      <Banner data={homeBanner} eyebrow="Prêches · Enseignements · Archives" />

      {/* 01 — Prédicateurs */}
      <section className="mx-auto max-w-none px-4 pt-16 sm:px-6 lg:pt-20">
        <SectionHeading
          index="01"
          eyebrow="Espace des prédicateurs"
          title="Celles et ceux qui transmettent l'enseignement"
          description="Chaque prédicateur dispose d'une page personnelle regroupant sa biographie, la liste de ses prêches et leurs dates de publication."
          href="/predicateurs"
          linkLabel="Tous les prédicateurs"
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {preachers.slice(0, 3).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <PreacherCard p={p as PreacherCardData} />
            </Reveal>
          ))}
          {!preachers.length && (
            <p className="text-sm text-ink-500">Aucun prédicateur publié pour l'instant.</p>
          )}
        </div>
      </section>

      {/* 02 — Derniers prêches */}
      <section id="derniers-preches" className="mx-auto max-w-none px-4 pt-16 sm:px-6 lg:pt-24">
        <SectionHeading
          index="02"
          eyebrow="Derniers prêches"
          title="Les enseignements récemment publiés"
          description="Vidéos et audios, classés par prédicateur, par thème et par date."
          href="/preches"
          linkLabel="Voir tous les prêches"
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((s, i) => (
            <Reveal key={s.id} delay={(i % 3) * 0.07}>
              <SermonCard s={s as unknown as SermonCardData} />
            </Reveal>
          ))}
          {!latest.length && (
            <p className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-10 text-center text-sm text-ink-500">
              Aucun prêche publié pour l'instant.
            </p>
          )}
        </div>
        <nav aria-label="Feuilleter les prêches" className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {page > 1 && (
            <Link href={`/?p=${Math.min(page - 1, sermons.pages)}`} scroll={false} className="rounded-full border border-forest-700 px-5 py-2.5 text-sm text-forest-700 hover:bg-forest-100">
              Précédent
            </Link>
          )}
          {page < sermons.pages && (
            <Link href={`/?p=${page + 1}`} scroll={false} className="rounded-full border border-forest-700 px-5 py-2.5 text-sm text-forest-700 hover:bg-forest-100">
              Suivant
            </Link>
          )}
          <Link href="/preches" className="rounded-full bg-forest-800 px-5 py-2.5 text-sm text-gold-300">
            Voir tout
          </Link>
        </nav>
      </section>

      {/* 03 — Histoire */}
      <section className="mx-auto max-w-none px-4 pt-16 sm:px-6 lg:pt-24">
        <SectionHeading
          index="03"
          eyebrow="Histoire"
          title="Les archives de la communauté"
          description="Histoire de l'Islam, de la communauté Ahmadiyya, du Messie Promis, des Califes et de l'Ahmadiyya au Burkina Faso."
          href="/histoire"
          linkLabel="Parcourir la rubrique"
        />
        {featuredArticle ? (
          <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
            <Reveal>
              <Link
                href={`/histoire/${featuredArticle.slug}`}
                className="group relative block aspect-[16/11] overflow-hidden rounded-sm bg-forest-900 sm:aspect-[16/9]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={featuredArticle.coverUrl || "/images/article-history.jpg"}
                  alt={featuredArticle.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-forest-950/92 via-forest-950/35 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <span className="eyebrow text-[0.58rem] text-gold-300">
                    {featuredArticle.category}
                  </span>
                  <span className="mt-2 block max-w-xl font-display text-2xl font-semibold leading-tight text-white sm:text-4xl">
                    {featuredArticle.title}
                  </span>
                  {featuredArticle.excerpt && (
                    <span className="mt-3 block max-w-lg text-sm leading-relaxed text-forest-100/85 line-clamp-2">
                      {featuredArticle.excerpt}
                    </span>
                  )}
                  <span className="mt-4 block text-[0.72rem] text-forest-100/70">
                    {formatDate(featuredArticle.publishedAt)}
                  </span>
                </span>
              </Link>
            </Reveal>

            <ul className="flex flex-col divide-y divide-sand-200 border-t border-sand-200">
              {sideArticles.map((a) => (
                <li key={a.id} className="flex-1">
                  <Link
                    href={`/histoire/${a.slug}`}
                    className="group flex h-full items-start gap-4 py-5 transition-colors hover:bg-sand-100"
                  >
                    <span className="eyebrow mt-1 w-16 shrink-0 text-[0.55rem] text-gold-700">
                      {a.category?.split(" ").slice(0, 2).join(" ")}
                    </span>
                    <span className="flex-1">
                      <span className="block font-display text-xl font-semibold leading-snug text-forest-800 group-hover:text-gold-700">
                        {a.title}
                      </span>
                      <span className="mt-1 block text-[0.72rem] text-ink-500">
                        {formatDate(a.publishedAt)}
                      </span>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-gold-600 transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
              {!sideArticles.length && (
                <li className="py-5 text-sm text-ink-500">Aucun article publié.</li>
              )}
            </ul>
          </div>
        ) : (
          <p className="text-sm text-ink-500">Aucun article publié pour l'instant.</p>
        )}
      </section>

      {/* 04 — MKA & Ansarullah */}
      <section className="mt-16 bg-forest-900 py-16 lg:mt-24 lg:py-20">
        <div className="mx-auto max-w-none px-4 sm:px-6">
          <SectionHeading
            index="04"
            eyebrow="Nos Majalis"
            title="La vie de la communauté au Burkina Faso"
            description="Deux espaces autonomes : les activités des Khuddam et celles des Ansarullah, chacun avec sa propre bannière, ses actualités et sa galerie."
            tone="dark"
          />
          <div className="grid gap-5 lg:grid-cols-2">
            {[
              {
                banner: mkaBanner,
                href: "/mka",
                title: "Majlis Khuddam-ul-Ahmadiyya",
                sub: "Activités nationales, régionales et locales · Ijtima · Waqar-e-Amal",
                icon: <Users className="h-4 w-4" />,
                fallback: "/images/banner-mka.jpg",
              },
              {
                banner: ansarBanner,
                href: "/ansarullah",
                title: "Majlis Ansarullah",
                sub: "Présentation · Organisation · Réunions · Ijtima · Activités spirituelles",
                icon: <Landmark className="h-4 w-4" />,
                fallback: "/images/banner-ansar.jpg",
              },
            ].map((card, i) => (
              <Reveal key={card.href} delay={i * 0.08}>
                <Link
                  href={card.href}
                  className="group relative block aspect-[16/12] overflow-hidden rounded-sm border border-forest-700 sm:aspect-[16/10]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.banner?.slides?.[0]?.url || card.fallback}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-forest-950/95 via-forest-950/55 to-forest-950/15" />
                  <span className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                    <span className="eyebrow inline-flex items-center gap-2 text-[0.58rem] text-gold-300">
                      {card.icon}
                      Section indépendante
                    </span>
                    <span className="mt-2 block font-display text-2xl font-semibold text-white sm:text-3xl">
                      {card.title}
                    </span>
                    <span className="mt-2 block text-sm text-forest-100/80">{card.sub}</span>
                    <span className="eyebrow mt-4 inline-flex items-center gap-2 text-[0.6rem] text-white transition-colors group-hover:text-gold-300">
                      Accéder à la section
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 05 — Actualités */}
      <section className="mx-auto max-w-none px-4 pt-16 sm:px-6 lg:pt-24">
        <SectionHeading
          index="05"
          eyebrow="Actualités"
          title="Annonces, événements et communiqués"
          description="Les publications récentes de toutes les rubriques du site, réunies dans une même chronologie."
          href="/actualites"
          linkLabel="Toutes les actualités"
        />
        <ul className="divide-y divide-sand-200 border-t border-sand-200">
          {actualites.items.map((a) => (
            <li key={a.id}>
              <Link
                href={`/actualites/${a.slug}`}
                className="group grid grid-cols-1 items-baseline gap-2 py-5 transition-colors hover:bg-sand-100 sm:grid-cols-[130px_160px_1fr_auto] sm:gap-6"
              >
                <time className="text-[0.78rem] text-ink-500" dateTime={a.publishedAt?.toISOString()}>
                  {formatDate(a.publishedAt)}
                </time>
                <span className="eyebrow text-[0.56rem] text-gold-700">{a.category}</span>
                <span className="font-display text-xl font-semibold leading-snug text-forest-800 group-hover:text-gold-700">
                  {a.title}
                </span>
                <ArrowRight className="hidden h-4 w-4 text-gold-600 transition-transform group-hover:translate-x-1 sm:block" />
              </Link>
            </li>
          ))}
          {!actualites.items.length && (
            <li className="py-5 text-sm text-ink-500">Aucune actualité publiée.</li>
          )}
        </ul>
      </section>

      {/* bandeau de service */}
      <section className="mx-auto mt-16 max-w-none px-4 sm:px-6 lg:mt-24">
        <div className="grid gap-px overflow-hidden rounded-sm border border-sand-200 bg-sand-200 sm:grid-cols-3">
          {[
            { icon: <BookOpen className="h-4 w-4" />, t: "Recherche globale", d: "Retrouvez un prêche, un article ou un prédicateur en une saisie.", href: "/recherche", cta: "Ouvrir", download: false },
            { icon: <CalendarClock className="h-4 w-4" />, t: "Contenus datés", d: "Chaque publication indique sa date, son thème et son origine.", href: "/preches", cta: "Ouvrir", download: false },
            { icon: <Download className="h-4 w-4" />, t: "Application Android (hors-ligne)", d: "Installez l'application mobile (559 Ko) pour consulter le catalogue et écouter vos prêches téléchargés même sans connexion.", href: "/TRESOR-SPIRITUEL.apk", cta: "Télécharger l'APK", download: true },
          ].map((f) =>
            f.download ? (
              <a
                key={f.t}
                href={f.href}
                download="TRESOR-SPIRITUEL.apk"
                className="group bg-forest-900 p-6 text-white transition-colors hover:bg-forest-800"
              >
                <span className="text-gold-300">{f.icon}</span>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">{f.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-forest-100/80">{f.d}</p>
                <span className="eyebrow mt-4 inline-flex items-center gap-1.5 text-[0.58rem] text-gold-300 group-hover:text-white">
                  {f.cta} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </a>
            ) : (
              <Link key={f.t} href={f.href} className="group bg-white p-6 transition-colors hover:bg-sand-100">
                <span className="text-gold-600">{f.icon}</span>
                <h3 className="mt-3 font-display text-xl font-semibold text-forest-800">{f.t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{f.d}</p>
                <span className="eyebrow mt-4 inline-flex items-center gap-1.5 text-[0.58rem] text-forest-700 group-hover:text-gold-700">
                  {f.cta} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            )
          )}
        </div>
      </section>
    </>
  );
}
