import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { formatDate } from "@/lib/format";
import { globalSearch } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recherche globale",
  description: "Recherchez un prêche, un prédicateur ou un article dans toute la bibliothèque.",
};

export default async function RecherchePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const results = q ? await globalSearch(q) : null;

  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="text-[0.72rem] text-ink-500">
        <Link href="/" className="hover:text-forest-700">
          Accueil
        </Link>
        <span className="mx-2 text-ink-300">/</span>
        <span className="text-forest-700">Recherche</span>
      </nav>

      <div className="mt-6 border-t border-sand-300 pt-6">
        <span className="eyebrow flex items-center gap-3 text-gold-700">
          <span className="h-px w-6 bg-gold-600" aria-hidden />
          Recherche globale
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-forest-800 sm:text-5xl">
          Que recherchez-vous ?
        </h1>
      </div>

      <form method="get" action="/recherche" className="mt-7 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="q" className="sr-only">
          Rechercher
        </label>
        <span className="flex flex-1 items-center gap-3 rounded-full border border-sand-300 bg-white px-5 focus-within:border-gold-600">
          <Search className="h-4 w-4 text-ink-300" aria-hidden />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Titre de prêche, nom de prédicateur, article…"
            className="w-full bg-transparent py-3.5 text-sm focus:outline-none"
            autoFocus
          />
        </span>
        <button
          type="submit"
          className="eyebrow rounded-full bg-forest-800 px-8 py-3.5 text-[0.62rem] text-gold-300 transition-colors hover:bg-forest-700"
        >
          Rechercher
        </button>
      </form>

      {!results && (
        <p className="mt-10 max-w-xl text-sm leading-relaxed text-ink-500">
          La recherche porte sur les titres, résumés, noms de prédicateurs et catégories de toutes
          les rubriques : prêches, histoire, MKA BF, Ansarullah BF et actualités.
        </p>
      )}

      {results && (
        <div className="mt-12 space-y-12">
          <p className="eyebrow text-[0.62rem] text-gold-700">
            {results.total} résultat{results.total > 1 ? "s" : ""} pour « {q} »
          </p>

          {results.total === 0 && (
            <div className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-14 text-center">
              <p className="font-display text-2xl text-forest-800">Aucun résultat</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-500">
                Essayez un autre terme : un nom de prédicateur, un thème ou un mot-clé de titre.
              </p>
            </div>
          )}

          {[
            { key: "sermons" as const, title: "Prêches", items: results.sermons },
            { key: "articles" as const, title: "Articles et actualités", items: results.articles },
            { key: "preachers" as const, title: "Prédicateurs", items: results.preachers },
          ].map((group) =>
            group.items.length ? (
              <section key={group.key}>
                <h2 className="border-t border-sand-300 pt-5 font-display text-2xl font-semibold text-forest-800">
                  {group.title}{" "}
                  <span className="text-base font-normal text-ink-500">({group.items.length})</span>
                </h2>
                <ul className="mt-4 divide-y divide-sand-200">
                  {group.items.map((item) => (
                    <li key={`${group.key}-${item.id}`}>
                      <Link
                        href={item.href}
                        className="group grid grid-cols-1 gap-2 py-4 transition-colors hover:bg-sand-100 sm:grid-cols-[92px_1fr_auto] sm:items-center sm:gap-5"
                      >
                        <span className="hidden h-16 w-[92px] overflow-hidden rounded-sm bg-forest-900 sm:block">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.coverUrl || "/images/hero-home-2.jpg"}
                            alt=""
                            aria-hidden
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </span>
                        <span>
                          <span className="block font-display text-xl font-semibold leading-snug text-forest-800 group-hover:text-gold-700">
                            {item.title}
                          </span>
                          {item.summary && (
                            <span className="mt-1 line-clamp-1 block text-sm text-ink-500">{item.summary}</span>
                          )}
                          <span className="mt-1 block text-[0.72rem] text-ink-500">
                            {formatDate(item.publishedAt)}
                            {"author" in item && item.author ? ` · ${item.author}` : ""}
                          </span>
                        </span>
                        <span className="eyebrow text-[0.55rem] text-gold-700">Ouvrir →</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null
          )}
        </div>
      )}
    </div>
  );
}
