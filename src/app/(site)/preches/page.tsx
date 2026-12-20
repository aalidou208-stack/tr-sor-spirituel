import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { Pagination } from "@/components/site/Pagination";
import { Reveal, SermonCard, type SermonCardData } from "@/components/site/Cards";
import { SectionHeading } from "@/components/site/SectionHeading";
import { listPreachers, listSermons } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prêches et enseignements",
  description:
    "Tous les prêches publiés : vidéos et audios, avec recherche et filtres par prédicateur, thème, type de contenu et date.",
};

const inputCls =
  "w-full rounded-sm border border-sand-300 bg-white px-3 py-2.5 text-sm text-ink-900 focus:border-gold-600 focus:outline-none";

export default async function PrechesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    preacher?: string;
    category?: string;
    type?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const preacherId = Number(sp.preacher || 0) || undefined;

  const [list, preachers] = await Promise.all([
    listSermons({
      q: sp.q,
      preacherId,
      category: sp.category,
      type: sp.type,
      from: sp.from,
      to: sp.to,
      page: Number(sp.page || 1),
    }),
    listPreachers(),
  ]);

  const activeFilters = [sp.q, sp.preacher, sp.category, sp.type, sp.from, sp.to].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="text-[0.72rem] text-ink-500">
        <Link href="/" className="hover:text-forest-700">
          Accueil
        </Link>
        <span className="mx-2 text-ink-300">/</span>
        <span className="text-forest-700">Prêches</span>
      </nav>

      <div className="mt-6 border-t border-sand-300 pt-6">
        <span className="eyebrow flex items-center gap-3 text-gold-700">
          <span className="h-px w-6 bg-gold-600" aria-hidden />
          Bibliothèque
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-forest-800 sm:text-5xl">
          Prêches et enseignements
        </h1>
        <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-500">
          {list.total} enseignement{list.total > 1 ? "s" : ""} publié{list.total > 1 ? "s" : ""} ·
          recherche et filtres par prédicateur, thème, type de contenu et date.
        </p>
      </div>

      {/* filtres */}
      <form
        method="get"
        action="/preches"
        className="mt-8 rounded-sm border border-sand-200 bg-sand-100 p-5"
        aria-label="Filtrer les prêches"
      >
        <div className="mb-4 flex items-center gap-2 text-forest-800">
          <SlidersHorizontal className="h-4 w-4 text-gold-600" aria-hidden />
          <span className="eyebrow text-[0.6rem]">Filtres</span>
          {activeFilters > 0 && (
            <Link href="/preches" className="ml-auto text-[0.72rem] text-forest-700 underline hover:text-gold-700">
              Réinitialiser ({activeFilters})
            </Link>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <label className="block lg:col-span-2">
            <span className="eyebrow text-[0.55rem] text-ink-700">Recherche</span>
            <span className="mt-1.5 flex items-center gap-2 rounded-sm border border-sand-300 bg-white px-3 focus-within:border-gold-600">
              <Search className="h-4 w-4 text-ink-300" aria-hidden />
              <input
                type="search"
                name="q"
                defaultValue={sp.q || ""}
                placeholder="Titre, thème ou prédicateur…"
                className="w-full bg-transparent py-2.5 text-sm focus:outline-none"
              />
            </span>
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Prédicateur</span>
            <select name="preacher" defaultValue={sp.preacher || ""} className={`mt-1.5 ${inputCls}`}>
              <option value="">Tous les prédicateurs</option>
              {preachers.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {p.fullName} ({p.sermonCount})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Thème</span>
            <select name="category" defaultValue={sp.category || ""} className={`mt-1.5 ${inputCls}`}>
              <option value="">Tous les thèmes</option>
              {list.categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="eyebrow text-[0.55rem] text-ink-700">Type de contenu</span>
            <select name="type" defaultValue={sp.type || ""} className={`mt-1.5 ${inputCls}`}>
              <option value="">Vidéo et audio</option>
              <option value="video" selected={sp.type === "video"}>
                Vidéo
              </option>
              <option value="audio" selected={sp.type === "audio"}>
                Audio
              </option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Du</span>
              <input type="date" name="from" defaultValue={sp.from || ""} className={`mt-1.5 ${inputCls}`} />
            </label>
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Au</span>
              <input type="date" name="to" defaultValue={sp.to || ""} className={`mt-1.5 ${inputCls}`} />
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="eyebrow rounded-full bg-forest-800 px-6 py-3 text-[0.62rem] text-gold-300 transition-colors hover:bg-forest-700"
          >
            Appliquer les filtres
          </button>
          <Link
            href="/preches"
            className="eyebrow rounded-full border border-sand-300 px-6 py-3 text-[0.62rem] text-ink-700 transition-colors hover:border-forest-700 hover:text-forest-700"
          >
            Tout afficher
          </Link>
        </div>
      </form>

      <section className="pt-12">
        <SectionHeading
          index={String(list.total).padStart(2, "0")}
          eyebrow="Résultats"
          title={sp.q ? `Recherche : « ${sp.q} »` : "Tous les prêches"}
          description={`Page ${list.page} sur ${list.pages}.`}
        />

        {list.items.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.items.map((s, i) => (
              <Reveal key={s.id} delay={(i % 3) * 0.06}>
                <SermonCard s={s as unknown as SermonCardData} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-16 text-center">
            <p className="font-display text-2xl text-forest-800">Aucun résultat</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
              Aucun prêche ne correspond à ces critères. Modifiez les filtres ou réinitialisez la
              recherche.
            </p>
            <Link
              href="/preches"
              className="eyebrow mt-6 inline-block rounded-full border border-forest-700 px-6 py-3 text-[0.6rem] text-forest-700 hover:bg-forest-800 hover:text-gold-300"
            >
              Réinitialiser
            </Link>
          </div>
        )}

        <Pagination
          page={list.page}
          pages={list.pages}
          basePath="/preches"
          params={{
            q: sp.q,
            preacher: sp.preacher,
            category: sp.category,
            type: sp.type,
            from: sp.from,
            to: sp.to,
          }}
        />
      </section>
    </div>
  );
}
