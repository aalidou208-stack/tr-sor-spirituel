import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { PreacherCard, Reveal, type PreacherCardData } from "@/components/site/Cards";
import { SectionHeading } from "@/components/site/SectionHeading";
import { listPreachers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prédicateurs",
  description:
    "Tous les prédicateurs de la bibliothèque TRESORSPIRITUEL : photographie, biographie et liste de leurs prêches.",
};

export default async function PredicateursPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q || "").trim().toLowerCase();
  const all = await listPreachers();
  const list = q
    ? all.filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          (p.shortBio || "").toLowerCase().includes(q) ||
          (p.role || "").toLowerCase().includes(q)
      )
    : all;

  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6">
      <nav aria-label="Fil d'Ariane" className="text-[0.72rem] text-ink-500">
        <Link href="/" className="hover:text-forest-700">
          Accueil
        </Link>
        <span className="mx-2 text-ink-300">/</span>
        <span className="text-forest-700">Prédicateurs</span>
      </nav>

      <div className="mt-6 border-t border-sand-300 pt-6">
        <span className="eyebrow flex items-center gap-3 text-gold-700">
          <span className="h-px w-6 bg-gold-600" aria-hidden />
          Équipe
        </span>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-forest-800 sm:text-5xl">
          Les prédicateurs
        </h1>
        <p className="mt-3 max-w-2xl text-[0.95rem] leading-relaxed text-ink-500">
          Chaque prédicateur dispose d'une page personnelle : photographie, biographie et ensemble de
          ses prêches avec dates de publication.
        </p>
      </div>

      <form method="get" action="/predicateurs" className="mt-7 flex max-w-md items-center gap-2">
        <label htmlFor="q" className="sr-only">
          Rechercher un prédicateur
        </label>
        <span className="flex flex-1 items-center gap-2 rounded-full border border-sand-300 bg-white px-4 focus-within:border-gold-600">
          <Search className="h-4 w-4 text-ink-300" aria-hidden />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={sp.q || ""}
            placeholder="Nom ou biographie…"
            className="w-full bg-transparent py-2.5 text-sm focus:outline-none"
          />
        </span>
        <button
          type="submit"
          className="eyebrow rounded-full bg-forest-800 px-5 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
        >
          Rechercher
        </button>
      </form>

      <section className="pt-12">
        <SectionHeading
          index={String(list.length).padStart(2, "0")}
          eyebrow="Résultats"
          title={sp.q ? `Recherche : « ${sp.q} »` : "Tous les prédicateurs"}
        />
        {list.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.06}>
                <PreacherCard p={p as PreacherCardData} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-16 text-center">
            <p className="font-display text-2xl text-forest-800">Aucun prédicateur trouvé</p>
            <p className="mt-2 text-sm text-ink-500">Essayez un autre nom ou effacez la recherche.</p>
            <Link
              href="/predicateurs"
              className="eyebrow mt-6 inline-block rounded-full border border-forest-700 px-6 py-3 text-[0.6rem] text-forest-700 hover:bg-forest-800 hover:text-gold-300"
            >
              Voir tous les prédicateurs
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
